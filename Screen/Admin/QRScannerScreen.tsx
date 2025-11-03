import React, { useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Alert,
  Modal,
  ActivityIndicator,
} from "react-native";
import { CameraView, useCameraPermissions } from "expo-camera";
import { CheckIn } from "../../services/chuyenbay";

export default function QRScannerScreen() {
  const [permission, requestPermission] = useCameraPermissions();
  const [scanned, setScanned] = useState(false);
  const [showCamera, setShowCamera] = useState(false);
  const [isCheckingIn, setIsCheckingIn] = useState(false);

  const handleScanQR = async () => {
    // Kiểm tra quyền truy cập camera
    if (!permission) {
      // Chưa có quyền, yêu cầu quyền
      const result = await requestPermission();
      if (result.granted) {
        setShowCamera(true);
        setScanned(false);
      } else {
        Alert.alert(
          "Thông báo",
          "Cần quyền truy cập camera để quét QR code"
        );
      }
    } else if (permission.granted) {
      // Đã có quyền, mở camera
      setShowCamera(true);
      setScanned(false);
    } else {
      // Chưa được cấp quyền, yêu cầu lại
      const result = await requestPermission();
      if (result.granted) {
        setShowCamera(true);
        setScanned(false);
      } else {
        Alert.alert(
          "Thông báo",
          "Cần quyền truy cập camera để quét QR code"
        );
      }
    }
  };

  const handleBarCodeScanned = async ({ data }: { data: string }) => {
    if (scanned || isCheckingIn) return; // Tránh quét nhiều lần hoặc đang xử lý
    
    setScanned(true);
    setShowCamera(false);
    setIsCheckingIn(true);
    
    try {
      // Gọi API CheckIn với ID từ QR code
      const response = await CheckIn(data);
      
      if (response.statusCode === 200) {
        // Check-in thành công
        Alert.alert(
          "Thành công",
          response.message || "Check-in thành công!",
          [
            {
              text: "Quét lại",
              onPress: () => {
                setScanned(false);
                setIsCheckingIn(false);
                setShowCamera(true);
              },
            },
            {
              text: "Đóng",
              onPress: () => {
                setScanned(false);
                setIsCheckingIn(false);
              },
              style: "cancel",
            },
          ]
        );
      } else {
        // Check-in thất bại
        Alert.alert(
          "Thông báo",
          response.message || "Check-in thất bại. Vui lòng thử lại.",
          [
            {
              text: "Quét lại",
              onPress: () => {
                setScanned(false);
                setIsCheckingIn(false);
                setShowCamera(true);
              },
            },
            {
              text: "Đóng",
              onPress: () => {
                setScanned(false);
                setIsCheckingIn(false);
              },
              style: "cancel",
            },
          ]
        );
      }
    } catch (error: any) {
      console.error("❌ Lỗi khi check-in:", error);
      const errorMessage = error?.response?.data?.message || error?.message || "Đã xảy ra lỗi khi check-in";
      Alert.alert(
        "Lỗi",
        errorMessage,
        [
          {
            text: "Quét lại",
            onPress: () => {
              setScanned(false);
              setIsCheckingIn(false);
              setShowCamera(true);
            },
          },
          {
            text: "Đóng",
            onPress: () => {
              setScanned(false);
              setIsCheckingIn(false);
            },
            style: "cancel",
          },
        ]
      );
    } finally {
      setIsCheckingIn(false);
    }
  };

  if (permission === null) {
    // Đang kiểm tra quyền
    return (
      <View style={styles.container}>
        <Text style={styles.text}>Đang tải...</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Quét QR Code</Text>
      
      <TouchableOpacity
        style={styles.button}
        onPress={handleScanQR}
        disabled={isCheckingIn}
      >
        {isCheckingIn ? (
          <ActivityIndicator size="small" color="#fff" />
        ) : (
          <Text style={styles.buttonText}>Quét QR Code</Text>
        )}
      </TouchableOpacity>
      
      {isCheckingIn && (
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color="#4A90E2" />
          <Text style={styles.loadingText}>Đang xử lý check-in...</Text>
        </View>
      )}

      {/* Modal Camera */}
      <Modal
        visible={showCamera}
        animationType="slide"
        onRequestClose={() => setShowCamera(false)}
      >
        <View style={styles.cameraContainer}>
          <CameraView
            style={styles.camera}
            facing="back"
            onBarcodeScanned={scanned ? undefined : handleBarCodeScanned}
            barcodeScannerSettings={{
              barcodeTypes: ["qr"], // Chỉ quét QR code
            }}
          >
            <View style={styles.overlay}>
              {/* Vùng quét QR - frame */}
              <View style={styles.scanArea}>
                <View style={[styles.corner, styles.topLeft]} />
                <View style={[styles.corner, styles.topRight]} />
                <View style={[styles.corner, styles.bottomLeft]} />
                <View style={[styles.corner, styles.bottomRight]} />
              </View>
              
              {/* Hướng dẫn */}
              <Text style={styles.instruction}>
                Đưa QR code vào khung để quét
              </Text>
              
              {/* Nút đóng */}
              <TouchableOpacity
                style={styles.closeButton}
                onPress={() => setShowCamera(false)}
              >
                <Text style={styles.closeButtonText}>Đóng</Text>
              </TouchableOpacity>
            </View>
          </CameraView>
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: "#fff",
    padding: 20,
  },
  title: {
    fontSize: 24,
    fontWeight: "bold",
    marginBottom: 40,
    color: "#1e293b",
  },
  text: {
    fontSize: 16,
    color: "#64748b",
  },
  button: {
    backgroundColor: "#4A90E2",
    paddingVertical: 16,
    paddingHorizontal: 32,
    borderRadius: 12,
    shadowColor: "#4A90E2",
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.3,
    shadowRadius: 6,
    elevation: 5,
  },
  buttonText: {
    color: "#fff",
    fontSize: 18,
    fontWeight: "700",
  },
  cameraContainer: {
    flex: 1,
  },
  camera: {
    flex: 1,
  },
  overlay: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.5)",
    justifyContent: "center",
    alignItems: "center",
  },
  scanArea: {
    width: 250,
    height: 250,
    position: "relative",
  },
  corner: {
    position: "absolute",
    width: 30,
    height: 30,
    borderColor: "#4A90E2",
  },
  topLeft: {
    top: 0,
    left: 0,
    borderTopWidth: 4,
    borderLeftWidth: 4,
  },
  topRight: {
    top: 0,
    right: 0,
    borderTopWidth: 4,
    borderRightWidth: 4,
  },
  bottomLeft: {
    bottom: 0,
    left: 0,
    borderBottomWidth: 4,
    borderLeftWidth: 4,
  },
  bottomRight: {
    bottom: 0,
    right: 0,
    borderBottomWidth: 4,
    borderRightWidth: 4,
  },
  instruction: {
    marginTop: 40,
    fontSize: 16,
    color: "#fff",
    textAlign: "center",
    backgroundColor: "rgba(0,0,0,0.5)",
    padding: 12,
    borderRadius: 8,
  },
  closeButton: {
    position: "absolute",
    bottom: 50,
    backgroundColor: "#EF4444",
    paddingVertical: 14,
    paddingHorizontal: 32,
    borderRadius: 12,
  },
  closeButtonText: {
    color: "#fff",
    fontSize: 16,
    fontWeight: "700",
  },
  loadingContainer: {
    marginTop: 20,
    alignItems: "center",
  },
  loadingText: {
    marginTop: 12,
    fontSize: 14,
    color: "#64748b",
  },
});


