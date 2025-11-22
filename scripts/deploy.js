import { execSync } from 'child_process';
import { readFileSync, existsSync } from 'fs';
import { fileURLToPath } from 'url';
import { dirname, resolve } from 'path';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

// .env.deploy 파일에서 설정 읽기
function loadDeployConfig() {
  const envPath = resolve(__dirname, '../.env.deploy');
  
  if (!existsSync(envPath)) {
    console.error('❌ .env.deploy 파일이 없습니다.');
    console.log('💡 .env.deploy 파일을 생성하고 다음 내용을 추가하세요:');
    console.log('   S3_BUCKET=idev-tenant-storage');
    console.log('   USER_ACCOUNT=skydbdbgmail');
    console.log('   DEPLOY_FOLDER=test1');
    process.exit(1);
  }
  
  const envContent = readFileSync(envPath, 'utf-8');
  const config = {};
  
  envContent.split('\n').forEach(line => {
    const trimmed = line.trim();
    if (trimmed && !trimmed.startsWith('#')) {
      const [key, ...valueParts] = trimmed.split('=');
      if (key && valueParts.length > 0) {
        config[key.trim()] = valueParts.join('=').trim();
      }
    }
  });
  
  return config;
}

// 환경 변수로 오버라이드 가능
const config = loadDeployConfig();
const S3_BUCKET = process.env.S3_BUCKET || config.S3_BUCKET;
const USER_ACCOUNT = process.env.USER_ACCOUNT || config.USER_ACCOUNT;
const DEPLOY_FOLDER = process.env.DEPLOY_FOLDER || config.DEPLOY_FOLDER;

if (!S3_BUCKET || !USER_ACCOUNT || !DEPLOY_FOLDER) {
  console.error('❌ 필수 설정이 없습니다: S3_BUCKET, USER_ACCOUNT, DEPLOY_FOLDER');
  process.exit(1);
}

const s3Path = `s3://${S3_BUCKET}/${USER_ACCOUNT}/${DEPLOY_FOLDER}/`;
const basePath = `${USER_ACCOUNT}/${DEPLOY_FOLDER}`;

console.log('🚀 S3 배포 시작');
console.log(`📦 버킷: ${S3_BUCKET}`);
console.log(`👤 사용자: ${USER_ACCOUNT}`);
console.log(`📁 폴더: ${DEPLOY_FOLDER}`);
console.log(`📍 경로: ${s3Path}`);
console.log('');

// dist 폴더 확인
const distPath = resolve(__dirname, '../dist');
if (!existsSync(distPath)) {
  console.error('❌ dist 폴더가 없습니다. 먼저 "npm run build"를 실행하세요.');
  process.exit(1);
}

// AWS CLI 확인
try {
  execSync('aws --version', { stdio: 'pipe' });
} catch (error) {
  console.error('❌ AWS CLI가 설치되어 있지 않습니다.');
  console.log('💡 설치 방법: https://aws.amazon.com/cli/');
  process.exit(1);
}

// 빌드 시 base 경로 설정 확인
console.log('🔍 빌드 설정 확인 중...');
const envDeployPath = resolve(__dirname, '../.env.deploy');
const envContent = readFileSync(envDeployPath, 'utf-8');
if (!envContent.includes('VITE_BASE_PATH')) {
  console.log('⚠️  .env.deploy에 VITE_BASE_PATH가 설정되지 않았습니다.');
  console.log(`💡 다음을 추가하세요: VITE_BASE_PATH=${basePath}`);
  console.log('   (현재 빌드는 기본 경로(/)로 진행됩니다)');
  console.log('');
}

try {
  console.log('📤 S3에 파일 업로드 중...');
  execSync(`aws s3 sync dist/ ${s3Path} --delete --exact-timestamps`, {
    stdio: 'inherit'
  });
  
  // CloudFront 캐시 무효화 (선택사항)
  if (config.CLOUDFRONT_DISTRIBUTION_ID) {
    console.log('');
    console.log('🔄 CloudFront 캐시 무효화 중...');
    execSync(
      `aws cloudfront create-invalidation --distribution-id ${config.CLOUDFRONT_DISTRIBUTION_ID} --paths "/*"`,
      { stdio: 'inherit' }
    );
  }
  
  // AWS 리전 확인
  let awsRegion = 'ap-northeast-2'; // 기본값
  try {
    const regionOutput = execSync('aws configure get region', { encoding: 'utf-8' }).trim();
    if (regionOutput) {
      awsRegion = regionOutput;
    }
  } catch (error) {
    // 리전 확인 실패 시 기본값 사용
  }
  
  // 정적 웹사이트 호스팅 URL 생성
  const websiteUrl = `http://${S3_BUCKET}.s3-website.${awsRegion}.amazonaws.com/${basePath}/`;
  const s3ObjectUrl = `https://${S3_BUCKET}.s3.${awsRegion}.amazonaws.com/${basePath}/index.html`;
  
  console.log('');
  console.log('✅ 배포 완료!');
  console.log(`📍 배포 경로: ${s3Path}`);
  console.log('');
  console.log('🌐 웹사이트 접속 URL:');
  console.log(`   ${websiteUrl}`);
  console.log('');
  console.log('📎 S3 객체 직접 접근 URL:');
  console.log(`   ${s3ObjectUrl}`);
  
  // CloudFront URL이 설정된 경우 표시
  if (config.CLOUDFRONT_DOMAIN) {
    console.log('');
    console.log('☁️  CloudFront URL:');
    console.log(`   https://${config.CLOUDFRONT_DOMAIN}/${basePath}/`);
  }
} catch (error) {
  console.error('');
  console.error('❌ 배포 실패:', error.message);
  console.error('');
  console.error('🔍 확인사항:');
  console.error('   1. AWS 자격 증명이 올바르게 설정되었는지 확인');
  console.error('   2. S3 버킷 접근 권한이 있는지 확인');
  console.error('   3. 경로가 올바른지 확인');
  process.exit(1);
}

