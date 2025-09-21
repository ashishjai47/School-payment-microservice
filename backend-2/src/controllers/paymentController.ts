import { Request, Response } from 'express';
import jwt from 'jsonwebtoken';
import axios from 'axios';
import OrderStatus from '../models/OrderStatus.js';
import mongoose from 'mongoose';
import OrderModel from '../models/OrderModel.js';
import WebhookLogModel from '../models/WebhookLogModel.js';
import logger from '../config/logger.js';

// @desc    Create a new payment request
// @route   POST /api/payments/create-payment
export const createPayment = async (req: Request, res: Response) => {
    const { amount, student_info, school_name } = req.body;

    if (!amount || !student_info || !school_name) {
        return res.status(400).json({ message: 'Amount, student info, and school name are required' });
    }

    try {
        // Saving the initial order details in our DB
        const newOrder = new OrderModel({
            school_id: process.env.SCHOOL_ID,
            trustee_id: 'trustee_12345',
            student_info,
            school_name,
        });
        await newOrder.save();

        // Preparing the payload for the JWT 'sign'
        const signPayload = {
            school_id: process.env.SCHOOL_ID as string,
            amount: amount.toString(),
            callback_url: process.env.CALLBACK_URL as string,
        };

        // Generating the JWT 'sign' using the PG_KEY
        const sign = jwt.sign(signPayload, process.env.PG_KEY as string);

        // Preparing the request body for the payment API
        const paymentRequestData = {
            school_id: process.env.SCHOOL_ID as string,
            amount: amount.toString(),
            callback_url: process.env.CALLBACK_URL as string,
            sign: sign,
        };

        // Calling the external payment API with relevant headers
        const { data } = await axios.post(
            process.env.PAYMENT_API_URL as any,
            paymentRequestData,
            {
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${process.env.API_KEY}`,
                },
            }
        );

        // Creating an initial "PENDING" status for this order
        const orderStatus = new OrderStatus({
            collect_id: newOrder._id, // This is our custom_order_id
            order_amount: Number(amount),
            status: 'PENDING',
        });
        await orderStatus.save();


        // Sending the payment URL back to the frontend
        res.status(201).json({
            collect_request_id: newOrder._id,
            collect_request_url: data.collect_request_url,
            sign: data.sign,
            message: 'Payment link created successfully',

        });

    } catch (error: any) {
        console.error('Error creating payment:', error.response?.data || error.message);
         // LOGGING: Log when payment creation fails
        const studentId = req.body.student_info?.id || 'Unknown';
        logger.error(`Failed to create payment link for student: ${studentId}. Reason: ${error.response?.data?.message || error.message}`);
        
        res.status(500).json({ message: 'Server error while creating payment' });
    }
};




// @desc    Handle incoming webhooks from the payment gateway
// @route   POST /api/payments/webhook
export const handleWebhook = async (req: Request, res: Response) => {
    const webhookPayload = req.body;

    const { order_info } = webhookPayload;

    // LOGGING: Log the incoming webhook event
    logger.info(`Webhook received for order_id: ${order_info?.order_id || 'Unknown'}`);

    // Storing the raw webhook payload for auditing purposes
    const log = new WebhookLogModel({ payload: webhookPayload });
    await log.save();

    if (!order_info || !order_info.order_id) {
        // LOGGING: Log bad webhook requests
        logger.warn('Webhook received with invalid payload format.');
        return res.status(400).json({ message: 'Invalid webhook payload' });
    }

    try {
        // The webhook's `order_id` is our `collect_id`
        const collect_id = new mongoose.Types.ObjectId(order_info.order_id);

        // Finding and updating the order status in our DB
        const updatedStatus = await OrderStatus.findOneAndUpdate(
            { collect_id: collect_id },
            {
                status: order_info.status.toUpperCase(),
                transaction_amount: order_info.transaction_amount,
                payment_mode: order_info.payment_mode,
                payment_details: order_info.payment_details,
                bank_reference: order_info.bank_reference,
                payment_message: order_info.Payment_message,
                payment_time: new Date(order_info.payment_time),
                error_message: order_info.error_message,
            },
            { new: true } // Return the updated document
        );

        if (!updatedStatus) {
            // LOGGING: Log when an order isn't found
            logger.warn(`Webhook received for non-existent order_id: ${order_info.order_id}`);
            return res.status(404).json({ message: 'Order not found' });
        }

        // LOGGING: Specifically log failed transactions for auditing
        if (order_info.status.toLowerCase() === 'failed') {
            logger.warn(`Transaction failed for order_id: ${order_info.order_id}. Reason: ${order_info.error_message}`);
        } else {
            logger.info(`Order ${order_info.order_id} status updated to ${order_info.status}`);
        }

        // Acknowledge receipt of the webhook
        res.status(200).json({ message: 'Webhook received successfully' });

    } catch (error) {
        console.error('Error processing webhook: ' + error);
        res.status(500).json({ message: 'Server error processing webhook' });
    }
};





// @desc    Check payment status manually (for debugging)
// @route   GET /api/payments/status/:collect_request_id
export const checkPaymentStatus = async (req: Request, res: Response) => {
    

    const { collect_request_id } = req.params;

    if (!collect_request_id) {
        return res.status(400).json({ message: 'Collect Request ID is required' });
    }

    try {
        const signPayload = {
            school_id: process.env.SCHOOL_ID as string,
            collect_request_id
        };

        const sign = jwt.sign(signPayload, process.env.PG_KEY as string, { noTimestamp: true });

        const schoolId = process.env.SCHOOL_ID;
        const url = `${process.env.PAYMENT_STATUS_API_URL_BASE}/${collect_request_id}?school_id=${schoolId}&sign=${sign}`;

        const { data } = await axios.get(url, {
            headers: {
                'Authorization': `Bearer ${process.env.API_KEY}`,
            },
        });

        if (data && data.status) {
            await OrderStatus.findOneAndUpdate(
                { collect_id: new mongoose.Types.ObjectId(collect_request_id) },
                { status: data.status.toUpperCase() },
                { new: true }
            );
        }

        res.status(200).json(data);

    } catch (error: any) {
        console.log("ERROR :", error);

        console.error('Error checking payment status:', error.response?.data || error.message);
        res.status(500).json({ message: 'Server error while checking payment status' });
    }
};


// There is an issue lies within the External Payment Status API.
// Run this command to reproduce the issue:
/*
curl --location --request GET 'https://dev-vanilla.edviron.com/erp/collect-request/68ce5aaa442c6ebd3524d5c5?school_id=65b0e6293e9f76a9694d84b4&sign=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJzY2hvb2xfaWQiOiI2NWIwZTYyOTNlOWY3NmE5Njk0ZDg0YjQiLCJjb2xsZWN0X3JlcXVlc3RfaWQiOiI2OGNlNWFhYTQ0MmM2ZWJkMzUyNGQ1YzUifQ.KeW2OuUAvoLpwzh12AFGpnsBZlfvZ6J--odfXQvhGzU' \
--header 'Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJ0cnVzdGVlSWQiOiI2NWIwZTU1MmRkMzE5NTBhOWI0MWM1YmEiLCJJbmRleE9mQXBpS2V5Ijo2fQ.IJWTYCOurGCFdRM2xyKtw6TEcuwXxGnmINrXFfsAdt0'
*/