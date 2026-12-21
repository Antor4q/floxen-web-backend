/* eslint-disable @typescript-eslint/no-unused-vars */
import { NextFunction, Request, Response } from "express";
import { userService } from "./user.service";
import { sendResponse } from "../../utils/sendResponse";
import httpStatus from "http-status-codes"
import { catchAsync } from "../../utils/catchAsync";
import { JwtPayload } from "jsonwebtoken";

const createUser = catchAsync( async(req: Request, res: Response) => {
    const user = await userService.createUser(req.body)

    sendResponse(res, {
        statusCode: httpStatus.CREATED,
        success: true,
        message: "User created successfully",
        data:user
    })
})
const getAllUsers = catchAsync( async(req: Request, res: Response) => {
    const result = await userService.getAllUsers(req.query as Record<string, string>)

    sendResponse(res, {
        statusCode: httpStatus.OK,
        success: true,
        message: "Users retrived successfully",
        data: result.data,
        meta: result.meta
    })
})
const getAllUsersN = catchAsync( async(req: Request, res: Response) => {
    const result = await userService.getAllUsersN()

    sendResponse(res, {
        statusCode: httpStatus.OK,
        success: true,
        message: "Users retrived successfully",
        data: result.data,
      
    })
})
const getMe = catchAsync(async(req: Request, res: Response, next: NextFunction)=>{
    const decodedToken = req.user as JwtPayload;

    const result = await userService.getMe(decodedToken.userId);
  
    sendResponse(res, {
        success: true,
        statusCode: httpStatus.OK,
        message: "User Retrieved Successfully",
        data: result.data,
        // meta: {}
    })
})
const getSingleUser = catchAsync( async(req: Request, res: Response) => {
    const slug = req.params.slug
    const user = await userService.getSingleUser(slug as string)

    sendResponse(res, {
        statusCode: httpStatus.OK,
        success: true,
        message: "Userd retrived successfully",
        data:user
    })
})
// const updateUser = catchAsync( async(req: Request, res: Response) => {
//     const userId = req.params.id
//     const payload = req.body
//     const verifiedToken = req.user
//     console.log("uid", userId, payload, verifiedToken)
//     const user = await userService.updateUser(userId as string , payload, verifiedToken as JwtPayload)

//     sendResponse(res, {
//         statusCode: httpStatus.OK,
//         success: true,
//         message: "Userd retrived successfully",
//         data:user
//     })
// })
const deleteUser = catchAsync( async(req: Request, res: Response) => {
    const userId = req.params.id
    
    const verifiedToken = req.user
    const user = await userService.deleteUser(userId as string , verifiedToken as JwtPayload)

    sendResponse(res, {
        statusCode: httpStatus.OK,
        success: true,
        message: "Userd deleted successfully",
        data:user
    })
})




export const UserControllers = {
    createUser,
    getAllUsers,
    getAllUsersN,
    getSingleUser,
    getMe,
    // updateUser,
    deleteUser
}