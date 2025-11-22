# S3 배포 가이드

이 문서는 CommuteFlow 프로젝트를 AWS S3에 배포하는 방법을 설명합니다.

## 📋 목차

- [개요](#개요)
- [사전 준비사항](#사전-준비사항)
- [프로젝트 구조](#프로젝트-구조)
- [설정 파일](#설정-파일)
- [배포 방법](#배포-방법)
- [웹사이트 URL 확인](#웹사이트-url-확인)
- [트러블슈팅](#트러블슈팅)

---

## 개요

이 프로젝트는 **Vite + React** 기반의 웹 애플리케이션을 AWS S3에 정적 웹사이트로 배포하도록 구성되어 있습니다.

### 배포 경로 규칙

```
버킷명/사용자계정명/배포폴더명
```

**예시:**
```
idev-tenant-storage/skydbdbgmail/test1
```

### 주요 기능

- ✅ 자동 빌드 및 배포
- ✅ 환경 변수 기반 설정 관리
- ✅ S3 경로 자동 생성
- ✅ 배포 후 웹사이트 URL 자동 표시
- ✅ CloudFront 캐시 무효화 지원 (선택사항)

---

## 사전 준비사항

### 1. AWS 계정 및 자격 증명 설정

#### AWS CLI 설치

```bash
# AWS CLI 설치 확인
aws --version

# 설치되어 있지 않은 경우
# macOS
brew install awscli

# Linux
curl "https://awscli.amazonaws.com/awscli-exe-linux-x86_64.zip" -o "awscliv2.zip"
unzip awscliv2.zip
sudo ./aws/install
```

#### AWS 자격 증명 설정

```bash
aws configure
```

다음 정보를 입력합니다:
- **AWS Access Key ID**: AWS 액세스 키
- **AWS Secret Access Key**: AWS 시크릿 키
- **Default region name**: `ap-northeast-2` (서울 리전)
- **Default output format**: `json`

또는 환경 변수로 설정:

```bash
export AWS_ACCESS_KEY_ID=your-access-key
export AWS_SECRET_ACCESS_KEY=your-secret-key
export AWS_DEFAULT_REGION=ap-northeast-2
```

### 2. S3 버킷 권한 확인

필요한 IAM 권한:
- `s3:PutObject` - 파일 업로드
- `s3:DeleteObject` - 파일 삭제
- `s3:ListBucket` - 버킷 목록 조회
- `s3:GetObject` - 파일 읽기

권한 테스트:

```bash
# 버킷 접근 확인
aws s3 ls s3://idev-tenant-storage/

# 경로 접근 확인
aws s3 ls s3://idev-tenant-storage/skydbdbgmail/
```

### 3. 정적 웹사이트 호스팅 활성화

S3 버킷에서 정적 웹사이트 호스팅이 활성화되어 있어야 합니다.

**AWS 콘솔에서 확인:**
1. S3 → `idev-tenant-storage` 버킷 선택
2. Properties → Static website hosting
3. Enable 확인

**또는 AWS CLI로 확인:**

```bash
aws s3api get-bucket-website --bucket idev-tenant-storage
```

---

## 프로젝트 구조

```
copy-of-commuteflow/
├── scripts/
│   └── deploy.js          # 배포 스크립트
├── dist/                   # 빌드 산출물 (배포 대상)
├── .env.deploy             # 배포 설정 파일
├── vite.config.ts          # Vite 설정 (base 경로 포함)
└── package.json            # npm 스크립트
```

---

## 설정 파일

### 1. `.env.deploy`

배포 관련 설정을 관리하는 파일입니다.

```env
# S3 배포 설정
S3_BUCKET=idev-tenant-storage
USER_ACCOUNT=skydbdbgmail
DEPLOY_FOLDER=test1

# Vite base 경로 설정 (배포 경로와 일치해야 함)
# 형식: 사용자계정명/배포폴더명
VITE_BASE_PATH=skydbdbgmail/test1

# CloudFront 배포 ID (선택사항)
# CLOUDFRONT_DISTRIBUTION_ID=E1234567890ABC

# CloudFront 도메인 (선택사항)
# CLOUDFRONT_DOMAIN=d1234567890.cloudfront.net
```

**설정 설명:**
- `S3_BUCKET`: S3 버킷 이름
- `USER_ACCOUNT`: 사용자 계정명
- `DEPLOY_FOLDER`: 배포 폴더명
- `VITE_BASE_PATH`: Vite 빌드 시 사용할 base 경로 (중요!)
- `CLOUDFRONT_DISTRIBUTION_ID`: CloudFront 사용 시 배포 ID
- `CLOUDFRONT_DOMAIN`: CloudFront 도메인

### 2. `vite.config.ts`

Vite 빌드 설정 파일입니다. `base` 경로가 자동으로 설정됩니다.

```typescript
export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, '.', '');
  
  // S3 배포 경로 설정
  const basePath = env.VITE_BASE_PATH || '';
  const base = basePath ? `/${basePath}/`.replace(/\/+/g, '/') : '/';
  
  return {
    base,  // 이 설정이 빌드된 파일의 경로를 결정합니다
    // ... 기타 설정
  };
});
```

**중요:** `VITE_BASE_PATH`는 `.env.deploy`의 설정과 일치해야 합니다.

### 3. `package.json`

배포 관련 npm 스크립트가 추가되어 있습니다.

```json
{
  "scripts": {
    "dev": "vite",
    "build": "vite build",
    "preview": "vite preview",
    "deploy": "npm run build && node scripts/deploy.js",
    "deploy:dry-run": "aws s3 sync dist/ s3://idev-tenant-storage/skydbdbgmail/test1/ --dryrun"
  }
}
```

---

## 배포 방법

### 기본 배포

```bash
npm run deploy
```

이 명령은 다음을 수행합니다:
1. 프로젝트 빌드 (`npm run build`)
2. `.env.deploy` 파일에서 설정 읽기
3. `dist/` 폴더의 파일을 S3에 동기화
4. 배포 완료 후 웹사이트 URL 표시

### 배포 전 시뮬레이션 (Dry Run)

실제 업로드 없이 어떤 파일이 업로드될지 확인:

```bash
npm run deploy:dry-run
```

### 환경 변수로 오버라이드

`.env.deploy` 파일의 설정을 환경 변수로 오버라이드할 수 있습니다:

```bash
S3_BUCKET=idev-tenant-storage \
USER_ACCOUNT=skydbdbgmail \
DEPLOY_FOLDER=production \
npm run deploy
```

### 수동 배포

빌드와 배포를 분리하여 실행:

```bash
# 1. 빌드만 실행
npm run build

# 2. 배포만 실행
node scripts/deploy.js
```

---

## 웹사이트 URL 확인

### 배포 스크립트 실행 시 자동 표시

`npm run deploy` 실행 후 자동으로 다음 URL이 표시됩니다:

```
✅ 배포 완료!
📍 배포 경로: s3://idev-tenant-storage/skydbdbgmail/test1/

🌐 웹사이트 접속 URL:
   http://idev-tenant-storage.s3-website.ap-northeast-2.amazonaws.com/skydbdbgmail/test1/

📎 S3 객체 직접 접근 URL:
   https://idev-tenant-storage.s3.ap-northeast-2.amazonaws.com/skydbdbgmail/test1/index.html
```

### URL 형식

#### 정적 웹사이트 호스팅 URL (권장)
```
http://<버킷명>.s3-website.<리전>.amazonaws.com/<경로>/
```

**예시:**
```
http://idev-tenant-storage.s3-website.ap-northeast-2.amazonaws.com/skydbdbgmail/test1/
```

#### S3 객체 직접 접근 URL
```
https://<버킷명>.s3.<리전>.amazonaws.com/<경로>/index.html
```

**예시:**
```
https://idev-tenant-storage.s3.ap-northeast-2.amazonaws.com/skydbdbgmail/test1/index.html
```

### AWS 콘솔에서 확인

1. AWS 콘솔 → S3 → `idev-tenant-storage` 버킷
2. Properties → Static website hosting
3. **Bucket website endpoint** 확인
4. 경로 추가: `/skydbdbgmail/test1/`

### AWS CLI로 확인

```bash
# 정적 웹사이트 호스팅 설정 확인
aws s3api get-bucket-website --bucket idev-tenant-storage

# 버킷 리전 확인
aws s3api get-bucket-location --bucket idev-tenant-storage

# 배포된 파일 목록 확인
aws s3 ls s3://idev-tenant-storage/skydbdbgmail/test1/ --recursive
```

---

## 트러블슈팅

### 1. 빌드된 파일의 경로가 잘못됨

**증상:** 웹사이트에서 리소스를 찾을 수 없음 (404 에러)

**원인:** `VITE_BASE_PATH` 설정이 `.env.deploy`와 일치하지 않음

**해결:**
1. `.env.deploy` 파일 확인
2. `VITE_BASE_PATH=skydbdbgmail/test1` 형식 확인
3. 빌드 시 환경 변수 확인:
   ```bash
   export VITE_BASE_PATH=skydbdbgmail/test1
   npm run build
   ```

### 2. AWS 자격 증명 오류

**증상:** `Unable to locate credentials` 에러

**해결:**
```bash
# AWS 자격 증명 재설정
aws configure

# 또는 환경 변수 확인
echo $AWS_ACCESS_KEY_ID
echo $AWS_SECRET_ACCESS_KEY
```

### 3. S3 버킷 접근 권한 오류

**증상:** `Access Denied` 에러

**해결:**
- IAM 권한 확인
- 버킷 정책 확인
- 버킷 소유자에게 권한 요청

### 4. dist 폴더가 없음

**증상:** `dist 폴더가 없습니다` 에러

**해결:**
```bash
# 먼저 빌드 실행
npm run build
```

### 5. AWS CLI가 설치되지 않음

**증상:** `AWS CLI가 설치되어 있지 않습니다` 에러

**해결:**
```bash
# macOS
brew install awscli

# Linux
curl "https://awscli.amazonaws.com/awscli-exe-linux-x86_64.zip" -o "awscliv2.zip"
unzip awscliv2.zip
sudo ./aws/install
```

### 6. 정적 웹사이트 호스팅이 비활성화됨

**증상:** 웹사이트 URL 접속 불가

**해결:**
1. AWS 콘솔 → S3 → 버킷 선택
2. Properties → Static website hosting
3. Enable 선택
4. Index document: `index.html`
5. Error document: `index.html` (SPA의 경우)

---

## 추가 설정 (선택사항)

### CloudFront 연동

CDN을 사용하여 더 빠른 속도와 HTTPS를 제공할 수 있습니다.

1. CloudFront 배포 생성
2. `.env.deploy`에 추가:
   ```env
   CLOUDFRONT_DISTRIBUTION_ID=E1234567890ABC
   CLOUDFRONT_DOMAIN=d1234567890.cloudfront.net
   ```
3. 배포 시 자동으로 캐시 무효화 및 URL 표시

### 여러 환경 배포

다른 환경(스테이징, 프로덕션)에 배포하려면:

```bash
# 스테이징
DEPLOY_FOLDER=staging VITE_BASE_PATH=skydbdbgmail/staging npm run deploy

# 프로덕션
DEPLOY_FOLDER=production VITE_BASE_PATH=skydbdbgmail/production npm run deploy
```

또는 별도의 `.env.deploy.staging`, `.env.deploy.production` 파일을 생성하고 스크립트를 수정할 수 있습니다.

---

## 참고사항

### HTTP vs HTTPS

- S3 정적 웹사이트 호스팅은 **HTTP만** 지원합니다
- HTTPS가 필요하면 **CloudFront**를 사용해야 합니다

### 파일 크기 제한

- S3 단일 객체 크기 제한: 5TB
- 일반적인 웹 애플리케이션에는 문제 없음

### 비용

- S3 스토리지 비용: 매우 저렴 (GB당 약 $0.023)
- 데이터 전송 비용: 첫 1GB 무료, 이후 GB당 약 $0.09

---

## 요약

### 빠른 시작

1. `.env.deploy` 파일 생성 및 설정
2. AWS 자격 증명 설정 (`aws configure`)
3. 배포 실행: `npm run deploy`
4. 표시된 URL로 접속 확인

### 주요 명령어

```bash
# 개발 서버 실행
npm run dev

# 빌드
npm run build

# 배포 (빌드 + 업로드)
npm run deploy

# 배포 전 확인
npm run deploy:dry-run
```

---

**작성일:** 2025-11-20  
**프로젝트:** CommuteFlow  
**버전:** 1.0.0

