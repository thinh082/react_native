import api from "./api"
import { getToken } from "../utils/secureStorage";

export interface TimChuyenBayRequest {
    IdLoaiVe: number;
    IdHangBay: number;
    MaSanBayDi: string;
    MaSanBayDen: string;
    NgayDi: string;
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
}

export interface GheNgoiModel {
    id: number;
    idChuyenBay: number;
    idLoaiVe: number;
    soGhe: string;
    idTrangThai: number;
    gia: number;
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
        loaiVe1: GheNgoiModel[]; // Phổ thông
        loaiVe3: GheNgoiModel[]; // Thương gia
        loaiVe4: GheNgoiModel[]; // Hạng đặc biệt
    };
}

export async function LayDanhSachChuyenBay(model: TimChuyenBayRequest): Promise<ChuyenBayResponse> {
    const response = await api.post<ChuyenBayResponse>("/api/ChuyenBay/LayDanhSachChuyenBay", model);
    return response.data;
}

export async function LayDanhSachGheNgoi(idChuyenBay: number): Promise<DanhSachGheNgoiGroupedResponse> {
    // console.log("🚀 Sending idChuyenBay to API:", idChuyenBay);
    const response = await api.post<DanhSachGheNgoiGroupedResponse>(`/api/ChuyenBay/DanhSachGheTheoChuyenBay?idChuyenBay=${idChuyenBay}`);
    return response.data;
}

export interface SetGheNgoiRequest {
    idGheNgoi: number;
    idChuyenBay: number;
    idUser: number;
}

export interface SetGheNgoiResponse {
    message: string;
    idGheNgoi?: number;
}

export async function SetGheNgoi(request: SetGheNgoiRequest): Promise<SetGheNgoiResponse> {
    // console.log("🚀 Setting seat with request:", request);
    const response = await api.post<SetGheNgoiResponse>("/api/ChuyenBay/SetTrangThaiGheNgoi", request);
    return response.data;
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