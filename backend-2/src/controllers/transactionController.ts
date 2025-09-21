import { Request, Response } from 'express';
import OrderStatus from '../models/OrderStatus.js';
import mongoose from 'mongoose';
import OrderModel from '../models/OrderModel.js';

// @desc    Fetch all transactions with server-side pagination, sorting, and filtering
// @route   GET /api/transactions
export const getAllTransactions = async (req: Request, res: Response) => {
    try {
        const page = parseInt(req.query.page as string) || 1;
        const limit = parseInt(req.query.limit as string) || 10;
        const skip = (page - 1) * limit;

        const sort = req.query.sort as string || 'createdAt';
        const order = req.query.order === 'desc' ? -1 : 1;
        const sortOptions: { [key: string]: 1 | -1 } = { [sort]: order };
        
        const statusFilter = req.query.status as string;

        
        const pipeline: any[] = [
            
            {
                $lookup: {
                    from: 'orders',
                    localField: 'collect_id',
                    foreignField: '_id',
                    as: 'orderDetails'
                }
            },
            { $unwind: '$orderDetails' },
        ];

        if (statusFilter) {
            pipeline.push({
                $match: {
                    status: statusFilter.toUpperCase()
                }
            });
        }
        
        pipeline.push({
            $facet: {
                // Sub-pipeline 1: Get the paginated and sorted data
                data: [
                    { $sort: sortOptions },
                    { $skip: skip },
                    { $limit: limit },
                    {
                        $project: {
                            _id: 0,
                            collect_id: '$collect_id',
                            custom_order_id: '$orderDetails._id',
                            school_id: '$orderDetails.school_id',
                            school_name: '$orderDetails.school_name',
                            gateway: '$orderDetails.gateway_name',
                            order_amount: '$order_amount',
                            transaction_amount: '$transaction_amount',
                            status: '$status',
                            payment_time: '$payment_time',
                            createdAt: '$createdAt',
                        }
                    }
                ],
                // Sub-pipeline 2: Get the total count of documents matching the filters
                metadata: [
                    { $count: 'total' }
                ]
            }
        });

       
        const result = await OrderStatus.aggregate(pipeline);

        const transactions = result[0].data;
        const totalTransactions = result[0].metadata[0]?.total || 0;
        const pageCount = Math.ceil(totalTransactions / limit);

        res.status(200).json({
            data: transactions,
            pageCount: pageCount,
        });

    } catch (error: any) {
        console.error('Error fetching transactions:', error);
        res.status(500).json({ message: 'Server Error' });
    }
};

// @desc    Fetch transactions by school ID
// @route   GET /api/transactions/school/:schoolId
export const getTransactionsBySchool = async (req: Request, res: Response) => {
    try {
        const { schoolId } = req.params;
        const transactions = await OrderModel.aggregate([
            { $match: { school_id: schoolId } },
            {
                $lookup: {
                    from: 'orderstatuses',
                    localField: '_id',
                    foreignField: 'collect_id',
                    as: 'statusDetails'
                }
            },
            { $unwind: '$statusDetails' },
            {
                $project: {
                    _id: 0,
                    collect_id: '$statusDetails.collect_id',
                    custom_order_id: '$_id',
                    school_id: '$school_id',
                    school_name: '$school_name',
                    gateway: '$gateway_name',
                    order_amount: '$statusDetails.order_amount',
                    transaction_amount: '$statusDetails.transaction_amount',
                    status: '$statusDetails.status',
                    payment_time: '$statusDetails.payment_time'
                }
            }
        ]);

        res.status(200).json(transactions);
    } catch (error: any) {
        console.error('Error fetching school transactions:', error);
        res.status(500).json({ message: 'Server Error' });
    }
};

// @desc    Check transaction status from our local DB
// @route   GET /api/transactions/status/:customOrderId
export const getTransactionStatus = async (req: Request, res: Response) => {
    try {
        const { customOrderId } = req.params;

        if (!mongoose.Types.ObjectId.isValid(customOrderId)) {
             return res.status(400).json({ message: 'Invalid Order ID format' });
        }
        
        const status = await OrderStatus.findOne({ collect_id: customOrderId });
        if (!status) {
            return res.status(440).json({ message: 'Transaction status not found' });
        }
        
        const order = await OrderModel.findById(status.collect_id);
        if (!order) {
            return res.status(404).json({ message: 'Associated order details not found' });
        }

        res.status(200).json({
            collect_id: status.collect_id,
            status: status.status,
            payment_message: status.payment_message,
            payment_time: status.payment_time,
            school_id: order.school_id,
            school_name: order.school_name,
        });
    } catch (error: any) {
        console.error('Error fetching transaction status:', error);
        res.status(500).json({ message: 'Server Error' });
    }
};