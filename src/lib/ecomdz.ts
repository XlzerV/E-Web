// Ecom-dz (Ecotrack) delivery integration.
// Submits a parcel/order to the delivery provider. This is a best-effort call:
// if it fails, the order is still saved in our database and can be retried
// from the admin dashboard.

export type EcomDzPayload = {
  reference: string;
  fullName: string;
  phone: string;
  wilayaCode: number;
  municipality: string;
  address: string;
  total: number;
  productName: string;
  quantity: number;
  notes?: string;
};

export type EcomDzResult = {
  success: boolean;
  tracking: string;
  message: string;
};

export async function submitToEcomDz(payload: EcomDzPayload): Promise<EcomDzResult> {
  const token = process.env.ECOMDZ_TOKEN;
  const apiKey = process.env.ECOMDZ_API_KEY;
  const baseUrl = (process.env.ECOMDZ_BASE_URL || "https://app.ecom-dz.com").replace(/\/$/, "");

  if (!token || !apiKey) {
    return { success: false, tracking: "", message: "Delivery credentials not configured" };
  }

  // Standard Ecotrack create-order payload used by ecom-dz providers.
  const body = {
    api_token: token,
    reference: payload.reference,
    nom_client: payload.fullName,
    telephone: payload.phone,
    telephone_2: "",
    adresse: payload.address,
    code_wilaya: payload.wilayaCode,
    commune: payload.municipality,
    montant: payload.total,
    remarque: payload.notes || "",
    produit: `${payload.productName} x${payload.quantity}`,
    type_id: 1, // livraison
    poids: 1,
    stop_desk: 0, // 0 = home delivery (à domicile)
    stock: 0,
    quantite: String(payload.quantity),
    fragile: 0,
  };

  try {
    const res = await fetch(`${baseUrl}/api/v1/create/order`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Accept: "application/json",
        Authorization: `Bearer ${token}`,
        "X-Api-Key": apiKey,
      },
      body: JSON.stringify(body),
      // Do not block order creation for too long.
      signal: AbortSignal.timeout(12000),
    });

    const text = await res.text();
    let data: Record<string, unknown> = {};
    try {
      data = JSON.parse(text);
    } catch {
      data = { raw: text };
    }

    if (!res.ok) {
      return {
        success: false,
        tracking: "",
        message: `Delivery API error (${res.status}): ${text.slice(0, 200)}`,
      };
    }

    const tracking =
      (data.tracking as string) ||
      (data.tracking_number as string) ||
      ((data.data as Record<string, unknown> | undefined)?.tracking as string) ||
      "";

    return {
      success: true,
      tracking: tracking || "",
      message: "Submitted to Ecom-dz successfully",
    };
  } catch (err) {
    return {
      success: false,
      tracking: "",
      message: `Delivery request failed: ${(err as Error).message}`,
    };
  }
}
