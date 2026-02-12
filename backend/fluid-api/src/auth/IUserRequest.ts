import e = require("express");
import {User} from "../models/postgres/user";

export interface IUserRequest extends e.Request {
  user: User
}