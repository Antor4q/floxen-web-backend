import { Types } from "mongoose";

export enum Role {
    SUPER_ADMIN = "SUPER_ADMIN",
    ADMIN = "ADMIN",
    USER = "USER"
}
export enum IsActive {
    ACTIVE = "ACTIVE",
    INACTIVE = "INACTIVE",
    BLOCKED = "BLOCKED"
}

export interface IAuthProvider {
    provider: "google" | "credentials";
    providerId: string;
}

export interface IUser {
    _id?: Types.ObjectId;
    name: string;
    email: string;
    slug?: string;
    plan?: string;
    password?: string;
   
    picture?:string;
    isDeleted?:boolean;
    deletedAt?:Date;
    deletedBy?:string;
    isActive?: IsActive;
    isVerified?:boolean;
    role: Role;
    auths: IAuthProvider[];

}