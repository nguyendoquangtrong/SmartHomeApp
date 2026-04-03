#!/bin/bash
# ================================================
# Build SmartHome App Release & Cài lên iPhone
# Chạy: bash build-release.sh
# ================================================

set -e  # Dừng nếu có lỗi

DEVICE_ID="00008110-00066D682184401E"
TEAM_ID="K726QK4SC2"
APP_PATH="/Users/ngtrong/Library/Developer/Xcode/DerivedData/SmartHomeApp-gjwlonazkmusnabrosdxtgjpgfhz/Build/Products/Release-iphoneos/SmartHomeApp.app"

echo "🔨 Đang build Release..."
xcodebuild \
  -workspace ios/SmartHomeApp.xcworkspace \
  -scheme SmartHomeApp \
  -configuration Release \
  -destination "id=$DEVICE_ID" \
  -allowProvisioningUpdates \
  CODE_SIGN_STYLE=Automatic \
  DEVELOPMENT_TEAM=$TEAM_ID \
  2>&1 | grep -E "error:|Build succeeded|BUILD FAILED|Signing Identity" | tail -10

echo ""
echo "📲 Đang cài lên iPhone..."
xcrun devicectl device install app \
  --device $DEVICE_ID \
  "$APP_PATH"

echo ""
echo "✅ Hoàn tất! Mở app trên iPhone."
echo "⚠️  Nếu thấy 'Untrusted Developer': Settings → General → VPN & Device Management → Trust"
