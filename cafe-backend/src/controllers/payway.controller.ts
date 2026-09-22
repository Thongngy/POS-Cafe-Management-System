import { Request, Response } from 'express';
import prisma from '../config/db';
import { getHash } from '../utils/payway';
import { sendOrderNotification } from '../services/telegram.service';

export const handlePaywayWebhook = async (req: Request, res: Response) => {
    try {
        console.log('Received PayWay webhook:', req.body);
        const { tran_id, status, hash, amount } = req.body;

        // In a real production app, verify the signature 'hash' from ABA PayWay
        // using the same getHash() function against the payload.
        // e.g. const expectedHash = getHash(tran_id + status + amount ...);
        // if (hash !== expectedHash) return res.status(400).send('Invalid signature');

        // Note: PayWay status "0" or "APPROVED" usually means success depending on API version
        if (status === '0' || status === 'APPROVED' || status === 'success') {
            const order = await prisma.order.findUnique({
                where: { id: tran_id },
                include: { table: true, orderItems: { include: { menuItem: true } } }
            });

            if (order && order.status === 'PENDING') {
                await prisma.$transaction(async (tx) => {
                    await tx.order.update({
                        where: { id: tran_id },
                        data: { status: 'COMPLETED' }
                    });

                    await tx.payment.create({
                        data: {
                            orderId: tran_id,
                            method: 'ABA_PAYWAY' as any,
                            amount: order.total
                        }
                    });
                });
                console.log(`Order ${tran_id} marked as COMPLETED via PayWay.`);

                // Send Telegram Notification for successful ABA PayWay orders
                sendOrderNotification({ ...order, status: 'COMPLETED', payments: [{ method: 'ABA_PAYWAY' }] }).catch(console.error);
            }
        }

        // Always respond 200 OK so PayWay knows we received it
        res.status(200).send('OK');
    } catch (error) {
        console.error('Webhook error:', error);
        res.status(500).send('Internal Server Error');
    }
};

import { checkABAPayWayTransaction } from '../utils/payway';

export const checkStatus = async (req: Request, res: Response) => {
    try {
        const orderId = req.params.orderId as string;

        const order = await prisma.order.findUnique({
            where: { id: orderId },
            include: { table: true, orderItems: { include: { menuItem: true } } }
        });

        if (!order) {
            return res.status(404).json({ message: 'Order not found' });
        }

        // If it's already completed (e.g. by webhook), return paid: true
        if (order.status === 'COMPLETED') {
            return res.status(200).json({ paid: true });
        }

        // Otherwise, ask ABA PayWay directly
        const checkRes = await checkABAPayWayTransaction(orderId);

        if (checkRes.status === 0 || checkRes.payment_status === 'APPROVED') {
            // It's paid! Update order status
            await prisma.$transaction(async (tx) => {
                await tx.order.update({
                    where: { id: orderId },
                    data: { status: 'COMPLETED' }
                });

                await tx.payment.create({
                    data: {
                        orderId: orderId,
                        method: 'ABA_PAYWAY' as any,
                        amount: order.total
                    }
                });
            });
            console.log(`Order ${orderId} marked as COMPLETED via manual status check.`);

            // Send Telegram Notification for successful ABA PayWay orders
            sendOrderNotification({ ...order, status: 'COMPLETED', payments: [{ method: 'ABA_PAYWAY' }] }).catch(console.error);
            
            return res.status(200).json({ paid: true });
        }

        // Still pending
        return res.status(200).json({ paid: false, raw: checkRes });
    } catch (error) {
        console.error('Check status error:', error);
        res.status(500).json({ message: 'Internal Server Error' });
    }
};
