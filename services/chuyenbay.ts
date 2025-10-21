import api from "./api"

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
    thoiGianOsanBayDiUtc: string;
    thoiGianOsanBayDenUtc: string;
    thoiGianBay: number;
}

export async function LayDanhSachChuyenBay(model: TimChuyenBayRequest): Promise<ChuyenBayResponse> {
    const response = await api.post<ChuyenBayResponse>("/api/ChuyenBay/LayDanhSachChuyenBay", model);
    return response.data;
}
