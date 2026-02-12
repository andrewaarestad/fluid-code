import e = require("express");
import {User} from "../models/database/user";

export interface IUserRequest extends e.Request {
  user: User
}