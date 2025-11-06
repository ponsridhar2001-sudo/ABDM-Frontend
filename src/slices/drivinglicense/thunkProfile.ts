import axios from "axios";
import fileToBase64 from "../../encryption/FiletoBase64";
import { createAsyncThunk } from "@reduxjs/toolkit";
import { v4 as uuidv4 } from "uuid";

type DrivingLicenseProfilePayload = {
  documentId: string;
  firstName: string;
  middleName?: string;
  lastName: string;
  dob: string;
  gender: string;
  address: string;
  state: string;
  district: string;
  pinCode: string;
  frontSideImage?: File | string | null;
  backSideImage?: File | string | null;
};

export const createDrivingLicenseProfile = createAsyncThunk(
  "drivingLicense/createProfile",
  async (payload: DrivingLicenseProfilePayload, { rejectWithValue }) => {
    try {
      const txnId = localStorage.getItem("dlverifytxnid");
      if (!txnId) {
        return rejectWithValue({ message: "Transaction ID is missing.", code: "NO_TXN_ID" });
      }
      const token = localStorage.getItem("accessToken");
      if (!token) {
        return rejectWithValue({ message: "User is not authenticated.", code: "NO_AUTH" });
      }

      let frontSidePhotoBase64: string | undefined;
      let backSidePhotoBase64: string | undefined;

      if (payload.frontSideImage instanceof File) {
        frontSidePhotoBase64 = await fileToBase64(payload.frontSideImage);
      } else if (typeof payload.frontSideImage === "string") {
        frontSidePhotoBase64 = payload.frontSideImage;
      }

      if (payload.backSideImage instanceof File) {
        backSidePhotoBase64 = await fileToBase64(payload.backSideImage);
      } else if (typeof payload.backSideImage === "string") {
        backSidePhotoBase64 = payload.backSideImage;
      }

      const requestId = uuidv4();
      const timestamp = new Date().toISOString();

      const requestPayload: Record<string, any> = {
        txnId,
        documentType: "DRIVING_LICENCE",
        documentId: payload.documentId,
        firstName: payload.firstName,
        lastName: payload.lastName,
        dob: payload.dob,
        gender: payload.gender,
        address: payload.address,
        state: payload.state,
        district: payload.district,
        pinCode: payload.pinCode,
        consent: { code: "abha-enrollment", version: "1.4" },
      };

      if (payload.middleName) requestPayload.middleName = payload.middleName;
      if (frontSidePhotoBase64) requestPayload.frontSidePhoto = frontSidePhotoBase64;
      if (backSidePhotoBase64) requestPayload.backSidePhoto = backSidePhotoBase64;

      const response = await axios.post(
        "https://abhasbx.abdm.gov.in/abha/api/v3/enrollment/enrol/byDocument",
        requestPayload,
        {
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
            "REQUEST-ID": requestId,
            TIMESTAMP: timestamp,
          },
        }
      );

      return response.data;
    } catch (error: any) {
      return rejectWithValue(error.response?.data || { message: error.message, code: "NETWORK_ERROR" });
    }
  }
);
