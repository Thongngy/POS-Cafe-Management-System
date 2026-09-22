import dotenv from 'dotenv';
dotenv.config();

const TELEGRAM_BOT_TOKEN = process.env.TELEGRAM_BOT_TOKEN;
const TELEGRAM_CHAT_ID = process.env.TELEGRAM_CHAT_ID;

export const sendOrderNotification = async (order: any) => {
  if (!TELEGRAM_BOT_TOKEN || !TELEGRAM_CHAT_ID) {
    console.log('Telegram Bot Token or Chat ID is not configured.');
    return;
  }

  try {
    // Format the message
    const orderNumber = order.orderNumber || 'N/A';

    // Get location and table safely
    let locationStr = 'N/A';
    if (order.location) locationStr = order.location;
    else if (order.table && order.table.location) locationStr = order.table.location;
    else if (order.table) locationStr = 'Dine In';

    const tableStr = order.table ? order.table.number : 'N/A';
    const paymentMethod = order.payments && order.payments.length > 0 ? order.payments[0].method : (order.status === 'COMPLETED' ? 'PAID' : 'PENDING');

    // Date formatting
    const dateObj = order.createdAt ? new Date(order.createdAt) : new Date();
    const dateStr = dateObj.toLocaleDateString('en-GB', { day: '2-digit', month: '2-digit', year: 'numeric' });
    const timeStr = dateObj.toLocaleTimeString('en-GB', { hour12: false });

    let itemsStr = '';
    let subtotal = 0;
    if (order.orderItems && order.orderItems.length > 0) {
      itemsStr = order.orderItems.map((item: any) => {
        const itemName = item.menuItem?.name || 'Item';
        const originalPrice = item.menuItem?.price;
        const priceStr = originalPrice && originalPrice > item.price ?
          `$${item.price.toFixed(2)} ( $${originalPrice.toFixed(2)} )` :
          `$${item.price.toFixed(2)}`;
        const lineTotal = item.price * item.quantity;
        subtotal += lineTotal;
        
        const modifiers = [];
        if (item.sugar && item.sugar !== "Default" && item.sugar !== "100%") modifiers.push(`Sugar: ${item.sugar}`);
        if (item.ice && item.ice !== "Default" && item.ice !== "100%") modifiers.push(`Ice: ${item.ice}`);
        const modifiersStr = modifiers.length > 0 ? `\n  └ ${modifiers.join(', ')}` : '';
        
        return `◽ ${itemName}${modifiersStr}\n${item.quantity} x ${priceStr} = *$${lineTotal.toFixed(2)}*`;
      }).join('\n');
    } else {
      // Fallback calculation if orderItems isn't populated as expected
      subtotal = (order.total || 0) + (order.discount || 0);
    }

    const discount = order.discount || 0;
    const total = order.total || 0;

    const message = `🧾 RECEIPT - ORDER #${orderNumber}
-----------------------------------------
📅 *Date:* ${dateStr}, ${timeStr}
📍 *Location:* ${locationStr}
🪑 *Table:* ${tableStr}
-----------------------------------------
🛒 *ITEMS:*
${itemsStr || 'N/A'}
-----------------------------------------
💵 *Subtotal:* $${subtotal.toFixed(2)}
🧧 *Discount:* $${discount.toFixed(2)}
💰 *TOTAL:* $${total.toFixed(2)}
💳 *Payment:* ${paymentMethod.replace('_', ' ')}
-----------------------------------------
🙏 _Thank you for your visit!_`;

    const url = `https://api.telegram.org/bot${TELEGRAM_BOT_TOKEN}/sendMessage`;
    const response = await fetch(url, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        chat_id: TELEGRAM_CHAT_ID,
        text: message,
        parse_mode: 'Markdown',
      }),
    });

    if (!response.ok) {
      const errorData = await response.text();
      console.error('Failed to send Telegram notification:', errorData);
    }
  } catch (error) {
    console.error('Error sending Telegram notification:', error);
  }
};
