import crypto from 'crypto';

const getApiUrl = () => process.env.ABA_PAYWAY_API_URL || 'https://checkout-sandbox.payway.com.kh/api/payment-gateway/v1/payments/purchase';
const getMerchantId = () => process.env.ABA_PAYWAY_MERCHANT_ID || '';
const getApiKey = () => process.env.ABA_PAYWAY_API_KEY || '';

export function getHash(str: string): string {
    const hmac = crypto.createHmac('sha512', getApiKey());
    hmac.update(str);
    return hmac.digest('base64');
}

export async function createABAPayWayTransaction(orderId: string, amount: number, rawFirstname: string = '', rawLastname: string = '', orderItems: any[] = [], discount: number = 0) {
    const req_time = new Date().toISOString().replace(/[-:T.Z]/g, '').slice(0, 14); // YYYYMMDDHHmmss
    const tran_id = orderId.replace(/-/g, '').slice(0, 20); // max 20 chars
    const amountStr = amount.toFixed(2);
    const merchant_id = getMerchantId();

    const return_url = `${process.env.FRONTEND_URL || 'http://localhost:3000'}/orders`;

    // Sanitize names to avoid PayWay validation errors (no numbers or special characters allowed)
    const firstname = rawFirstname.replace(/[^a-zA-Z\s]/g, '').slice(0, 100).trim();
    const lastname = rawLastname.replace(/[^a-zA-Z\s]/g, '').slice(0, 100).trim();

    // Base64 encode items if present
    let itemsBase64 = '';
    if (orderItems && orderItems.length > 0) {
        itemsBase64 = Buffer.from(JSON.stringify(orderItems)).toString('base64');
    }

    // Always create custom fields to show Order ID and Discount Amount in PayWay Additional Details
    const customFields = Buffer.from(JSON.stringify({
        order_id: orderId,
        discount_amount: discount.toFixed(2)
    })).toString('base64');

    // According to ABA PayWay docs, hash is generated from concatenated values
    const hashString = `${req_time}${merchant_id}${tran_id}${amountStr}${itemsBase64}${firstname}${lastname}abapay_qr${return_url}${customFields}`;
    const hash = getHash(hashString);

    const payload: any = {
        req_time,
        merchant_id,
        tran_id,
        amount: amountStr,
        payment_option: 'abapay_qr', // Requesting QR code
        hash,
        return_url,
    };

    if (itemsBase64) payload.items = itemsBase64;
    if (firstname) payload.firstname = firstname;
    if (lastname) payload.lastname = lastname;
    if (customFields) payload.custom_fields = customFields;

    const apiKey = getApiKey();
    // MOCK RESPONSE FOR DEVELOPMENT IF NO API KEY IS SET
    if (!apiKey || apiKey === '') {
        console.log('No ABA_PAYWAY_API_KEY found, returning mock QR string for testing.');
        return {
            status: 0,
            description: 'Success',
            qrString: `aba://pay?tran_id=${tran_id}&amount=${amountStr}`
        };
    }

    try {
        const formData = new URLSearchParams();
        for (const [key, value] of Object.entries(payload)) {
            formData.append(key, value as string);
        }

        const response = await fetch(getApiUrl(), {
            method: 'POST',
            headers: {
                'Content-Type': 'application/x-www-form-urlencoded'
            },
            body: formData.toString()
        });

        const data = await response.json();
        return data; // Expected to contain qrString or similar
    } catch (error) {
        console.error('Error creating ABA PayWay transaction:', error);
        throw error;
    }
}

export async function checkABAPayWayTransaction(orderId: string) {
    const req_time = new Date().toISOString().replace(/[-:T.Z]/g, '').slice(0, 14);
    const tran_id = orderId.replace(/-/g, '').slice(0, 20);
    const merchant_id = getMerchantId();
    const apiKey = getApiKey();

    if (!apiKey || apiKey === '') {
        return { status: 0, payment_status: 'APPROVED' }; // Mock successful payment
    }

    const hashString = `${req_time}${merchant_id}${tran_id}`;
    const hash = getHash(hashString);

    const payload = {
        req_time,
        merchant_id,
        tran_id,
        hash
    };

    try {
        const formData = new URLSearchParams();
        for (const [key, value] of Object.entries(payload)) {
            formData.append(key, value);
        }

        const checkUrl = getApiUrl().replace('/purchase', '/check-transaction');

        const response = await fetch(checkUrl, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/x-www-form-urlencoded'
            },
            body: formData.toString()
        });

        const data = await response.json();
        return data;
    } catch (error) {
        console.error('Error checking ABA PayWay transaction:', error);
        throw error;
    }
}
