import api from "./api"
import { getToken } from "../utils/secureStorage";

export interface TimChuyenBayRequest {
    IdLoaiVe: number;
    IdHangBay: number;
    MaSanBayDi: string;
    MaSanBayDen: string;
    NgayDi: string;
    GiaMin: number;
    GiaMax: number;
    idTienNghi: string;
}

export interface ChuyenBayResponse {
    statusCode: number;
    message: string;
    data: ChuyenBayModel[];
}

export interface ChuyenBayModel {
    id: number;
    hangBay: {
        id: number;
        tenHang: string;
    };
    sanBayDi: {
        maSanBayDi: string;
        ten: string;
    };
    sanBayDen: {
        maSanBayDen: string;
        ten: string;
    };
    lichBay: LichBayModel[];
}

export interface LichBayModel {
    id: number;
    idTuyenBay: number;
    thoiGianOsanBayDiUtc: string;
    thoiGianOsanBayDenUtc: string;
    thoiGianBay: number;
    gia: number;
    soLuongGhe: number;
    tenTienIch?: string[];
}

export interface GheNgoiModel {
    id: number;
    idChuyenBay: number;
    idLoaiVe: number;
    soGhe: string;
    idTrangThai: number;
}

export interface DanhSachGheNgoiResponse {
    statusCode: number;
    message: string;
    data: GheNgoiModel[];
}

export interface DanhSachGheNgoiGroupedResponse {
    statusCode: number;
    message: string;
    data: {
        LoaiVe1: GheNgoiModel[]; // Phổ thông
        LoaiVe3: GheNgoiModel[]; // Thương gia
        LoaiVe4: GheNgoiModel[]; // Hạng đặc biệt
    };
}

export async function LayDanhSachChuyenBay(model: TimChuyenBayRequest): Promise<ChuyenBayResponse> {
    const response = await api.post<ChuyenBayResponse>("/api/ChuyenBay/LayDanhSachChuyenBay", model);
    return response.data;
}

export async function LayDanhSachGheNgoi(idLichBay: number, idTuyenBay: number): Promise<DanhSachGheNgoiGroupedResponse> {
    try {
        // Validate params
        if (!idLichBay || idLichBay <= 0) {
            throw new Error("idLichBay không hợp lệ");
        }
        if (!idTuyenBay || idTuyenBay <= 0) {
            throw new Error("idTuyenBay không hợp lệ");
        }
        
        console.log("🚀 Sending idLichBay and idTuyenBay to API:", idLichBay, idTuyenBay);
        const url = `/api/ChuyenBay/DanhSachGheTheoChuyenBay?idLichBay=${idLichBay}&idTuyenBay=${idTuyenBay}`;
        console.log("📡 API URL:", url);
        const response = await api.post<DanhSachGheNgoiGroupedResponse>(url, {}); // Empty body
        console.log("✅ API Response:", response.data);
        return response.data;
    } catch (error: any) {
        console.error("❌ Lỗi khi lấy danh sách ghế:", error);
        
        // Xử lý lỗi từ API
        if (error.response?.data) {
            return error.response.data;
        }
        
        // Lỗi validation hoặc mạng
        return {
            statusCode: 500,
            message: error.message || "Lỗi kết nối server. Vui lòng thử lại.",
            data: {
                LoaiVe1: [],
                LoaiVe3: [],
                LoaiVe4: []
            }
        };
    }
}

export interface SetGheNgoiRequest {
    idGheNgoi: number[];
    idLichBay: number;
}

export interface SetGheNgoiResponse {
    statusCode: number;
    message: string;
    lockedSeats?: number[];
    failedSeats?: number[];
    error?: string;
}

export async function SetGheNgoi(request: SetGheNgoiRequest): Promise<SetGheNgoiResponse> {
    // console.log("🚀 Setting seat with request:", request);
    try {
        const token = await getToken();
        const response = await api.post<SetGheNgoiResponse>(
            "/api/ChuyenBay/SetTrangThaiGheNgoi", 
            request,
            { headers: { Authorization: `Bearer ${token}` } }
        );
        return response.data;
    } catch (error: any) {
        // console.error("❌ Lỗi khi giữ ghế:", error);
        
        if (error.response?.data) {
            return error.response.data;
        }
        
        return {
            statusCode: 500,
            message: "Lỗi kết nối server. Vui lòng thử lại."
        };
    }
}

export interface ReleaseSeatRequest {
    idGheNgoi: number[];
    idLichBay: number;
}

export interface ReleaseSeatResponse {
    statusCode: number;
    message: string;
    releasedSeats?: number[];
}

export interface DatVeRequest {
    IdGheNgois: number[];
    IdChuyenBay: number;
    IdTuyenBay: number;
    IdLichBay: number;
    IdChiTietPhieuGiamGia?: number;
    Gia: number;
    SelectedPayment: number;
}

export interface DatVeResponse {
    statusCode: number;
    message: string;
    url?: string;
    state?: string;
    error?: string;
}

export async function ReleaseSeat(request: ReleaseSeatRequest): Promise<ReleaseSeatResponse> {
    // console.log("🚀 Trả ghế với request:", request);
    
    try {
        const token = await getToken();
        const response = await api.post<ReleaseSeatResponse>(
            "/api/ChuyenBay/ReleaseSeat",
            request,
            { headers: { Authorization: `Bearer ${token}` } }
        );
        return response.data;
    } catch (error: any) {
        // console.error("❌ Lỗi khi trả ghế:", error);
        
        if (error.response?.data) {
            return error.response.data;
        }
        
        return {
            statusCode: 500,
            message: "Lỗi kết nối server. Vui lòng thử lại."
        };
    }
}

export async function DatVe(request: DatVeRequest): Promise<DatVeResponse> {
    // console.log("🚀 Đặt vé với request:", request);
    
    try {
        const token = await getToken();
        const response = await api.post<DatVeResponse>(
            "/api/ChuyenBay/DatVe",
            request,
            { headers: { Authorization: `Bearer ${token}` } }
        );
        // console.log("✅ Response từ API:", response.data);
        return response.data;
    } catch (error: any) {
        // console.error("❌ Lỗi khi đặt vé:", error);
        
        // Xử lý lỗi từ API
        if (error.response?.data) {
            return error.response.data;
        }
        
        // Lỗi mạng hoặc lỗi khác
        return {
            statusCode: 500,
            message: "Lỗi kết nối server. Vui lòng thử lại."
        };
    }
}

export interface HuyDatVeResponse {
    statusCode: number;
    message: string;
    error?: string;
}

export async function HuyDatVe(idDatVe: number, lyDoHuy: string): Promise<HuyDatVeResponse> {
    try {
        const token = await getToken();
        // Dùng POST method với query params trong URL
        const url = `/api/ChuyenBay/HuyDatVe?idDatVe=${idDatVe}&lyDoHuy=${encodeURIComponent(lyDoHuy)}`;
        const response = await api.post<HuyDatVeResponse>(
            url,
            {}, // Empty body
            { headers: { Authorization: `Bearer ${token}` } }
        );
        return response.data;
    } catch (error: any) {
        console.error("❌ Lỗi khi hủy vé:", error);
        // Xử lý lỗi từ API
        if (error.response?.data) {
            return error.response.data;
        }
        
        // Lỗi mạng hoặc lỗi khác
        return {
            statusCode: 500,
            message: "Lỗi kết nối server. Vui lòng thử lại."
        };
    }
}

export interface CheckInResponse {
    statusCode: number;
    message: string;
    error?: string;
}

export async function CheckIn(id: string): Promise<CheckInResponse> {
    try {
        const token = await getToken();
        const response = await api.post<CheckInResponse>(
            `/api/ChuyenBay/CheckIn?id=${encodeURIComponent(id)}`,
            {},
            { headers: { Authorization: `Bearer ${token}` } }
        );
        return response.data;
    } catch (error: any) {
        console.error("❌ Lỗi khi check-in:", error);
        // Xử lý lỗi từ API
        if (error.response?.data) {
            return error.response.data;
        }
        
        // Lỗi mạng hoặc lỗi khác
        return {
            statusCode: 500,
            message: "Lỗi kết nối server. Vui lòng thử lại."
        };
    }
}