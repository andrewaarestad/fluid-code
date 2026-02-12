import e = require("express");
import {Meter} from "../models/database/meter";

export interface IFirmwareRequest extends e.Request {
  user: Meter
}