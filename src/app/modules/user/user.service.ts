import { JwtPayload } from "jsonwebtoken";
import { envConfig } from "../../config/env";
import AppError from "../../errorHelpers/appError";
import { IAuthProvider, IsActive, IUser, Role } from "./user.interface";
import { User } from "./user.model";
import bcrypt from "bcryptjs"
import httpStatus from "http-status-codes"
import { QueryBuilder } from "../../utils/queryBuilder";
import { userSearchableFields } from "./user.contants";
import mongoose from "mongoose";

const createUser = async(payload: Partial<IUser>) => {
    const {email, password, ...rest} = payload
 const isUserExist = await User.findOne({email:email})

 if(isUserExist){
    throw new AppError( 400, "User already exist")
 }
const hashedPassword = await bcrypt.hash(password as string, Number(envConfig.BCRYPT_SALT_ROUND))
const authProvider:IAuthProvider = {provider: "credentials", providerId: email as string}

const user = await User.create({
    email,
    password: hashedPassword,
    role: Role.USER,
    auths: [authProvider],
    ...rest
})
return user

}




const getAllUsers = async (query: Record<string, string>) => {
  const queryBuilder = new QueryBuilder(
    // age: User.find()
    User.find({ isDeleted: { $ne: true } }).select("-password"),
    query
  );

  const users = queryBuilder
    .search(userSearchableFields)
    .filter()
    .sort()
    .fields()
    .paginate();

  const [data, meta] = await Promise.all([
    users.build(),
    queryBuilder.getMeta(),
  ]);

  return { data, meta };
};

  

const getSingleUser = async(slug: string) => {
    const user = await User.findOne({slug}).select("-pasword")
    return user
}

const getMe = async (userId:string) => {
  const user = await User.findById(userId).select("-password");
  return {
    data: user
  };
};


const updateUserStatus = async (
  userId: string,
  payload: { isActive: IsActive },
  decodedToken: JwtPayload
) => {
  if (!mongoose.isValidObjectId(userId)) {
    throw new AppError(httpStatus.BAD_REQUEST, "Invalid user id");
  }

  const targetUser = await User.findById(userId);

  if (!targetUser || targetUser.isDeleted) {
    throw new AppError(httpStatus.NOT_FOUND, "User not found");
  }

  // nijer status nijei change korte parbe na (nijeke block kore lockout)
  if (targetUser._id.toString() === decodedToken.userId) {
    throw new AppError(httpStatus.BAD_REQUEST, "You cannot change your own status");
  }

  // super admin-er status keu change korte parbe na
  if (targetUser.role === Role.SUPER_ADMIN) {
    throw new AppError(httpStatus.FORBIDDEN, "Super admin status cannot be changed");
  }

  // admin-er status sudhu super admin change korte parbe
  if (targetUser.role === Role.ADMIN && decodedToken.role !== Role.SUPER_ADMIN) {
    throw new AppError(httpStatus.FORBIDDEN, "Only super admin can change an admin's status");
  }

  return User.findByIdAndUpdate(
    userId,
    { isActive: payload.isActive },
    { new: true, runValidators: true }
  ).select("-password");
};

// export object-e add koro: updateUserStatus



const deleteUser = async (userId: string, decodedToken: JwtPayload) => {
  if (!mongoose.isValidObjectId(userId)) {
    throw new AppError(httpStatus.BAD_REQUEST, "Invalid user id");
  }

  const targetUser = await User.findById(userId);

  if (!targetUser || targetUser.isDeleted) {
    throw new AppError(httpStatus.NOT_FOUND, "User not found");
  }

  // nijeke delete kora jabe na
  if (targetUser._id.toString() === decodedToken.userId) {
    throw new AppError(httpStatus.BAD_REQUEST, "You cannot delete your own account");
  }

  // super admin keu delete korte parbe na
  if (targetUser.role === Role.SUPER_ADMIN) {
    throw new AppError(httpStatus.FORBIDDEN, "Super admin cannot be deleted");
  }

  // admin-ke sudhu super admin delete korte parbe
  if (targetUser.role === Role.ADMIN && decodedToken.role !== Role.SUPER_ADMIN) {
    throw new AppError(httpStatus.FORBIDDEN, "Only super admin can delete an admin");
  }

  await User.findByIdAndUpdate(userId, {
  isDeleted: true,
  deletedAt: new Date(),
  deletedBy: decodedToken.userId, // tomar JWT-r field naam onujayi
});

  return null;
};

// export object-e add koro: deleteUser


export const userService = {
    createUser,
    getAllUsers,
   
    getSingleUser,
    getMe,
    updateUserStatus,
    deleteUser
}