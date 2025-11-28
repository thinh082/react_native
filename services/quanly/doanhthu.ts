import api from "../api";
import { getToken } from "../../utils/secureStorage";

export interface DoanhThuRequest {
  time: string;
}


export interface DoanhThuResponse {
  statusCode: number;
  message: string;
  doanhThu?: number;
}

const withAuth = async () => {
  const token = await getToken();
  return { Authorization: `Bearer ${token}` };
};

export async function getDoanhThuTheoNgay(ngay: string): Promise<DoanhThuResponse> {
  const headers = await withAuth();
  const resp = await api.get<DoanhThuResponse>(`/api/QuanLyDoanhThu/DoanhThuTheoNgay`, {
    params: { ngay },
    headers,
  });
  return resp.data;
}

export async function getDoanhThuTheoThang(thang: string): Promise<DoanhThuResponse> {
  const headers = await withAuth();
  const resp = await api.get<DoanhThuResponse>(`/api/QuanLyDoanhThu/DoanhThuTheoThang`, {
    params: { thang },
    headers,
  });
  return resp.data;
}

export async function getDoanhThuTheoNam(nam: string): Promise<DoanhThuResponse> {
  const headers = await withAuth();
  const resp = await api.get<DoanhThuResponse>(`/api/QuanLyDoanhThu/DoanhThuTheoNam`, {
    params: { nam },
    headers,
  });
  return resp.data;
}

