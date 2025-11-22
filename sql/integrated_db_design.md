# CommuteFlow 통합 데이터베이스 설계

이 문서는 CommuteFlow 애플리케이션의 4개 주요 기능(대시보드, 기록 관리, 근무 현황, 정정 관리)이 **관계형 데이터베이스(RDBMS)** 내에서 유기적으로 작동하도록 설계된 스키마 및 ERD를 설명합니다.

---

## 1. ERD (Entity-Relationship Diagram)

각 테이블은 **Foreign Key(외래 키)**를 통해 연결되어 있어 데이터 무결성을 보장합니다.

```mermaid
erDiagram
    DEPARTMENTS ||--|{ EMPLOYEES : has
    EMPLOYEES ||--|{ ATTENDANCE_LOGS : generates
    EMPLOYEES ||--|{ CORRECTION_REQUESTS : makes
    EMPLOYEES ||--|{ CORRECTION_REQUESTS : manages
    ATTENDANCE_LOGS |o--|{ CORRECTION_REQUESTS : targets

    DEPARTMENTS {
        int id PK
        string name
        string code
    }

    EMPLOYEES {
        int id PK
        string employee_code UK "사번 (e.g. E001)"
        string name
        int department_id FK
        string position
        date join_date
    }

    ATTENDANCE_LOGS {
        bigint id PK
        int employee_id FK
        date date
        time start_time
        time end_time
        enum status "Normal, Late, EarlyLeave, Absent, Vacation, Overtime"
        int work_minutes "총 근무 분(min)"
    }

    CORRECTION_REQUESTS {
        bigint id PK
        int requester_id FK "요청자"
        bigint attendance_log_id FK "대상 로그 (Nullable)"
        date target_date "로그가 없을 경우 날짜 지정"
        string request_type "출근누락, 퇴근누락, 휴가 등"
        string reason
        enum status "Pending, Approved, Rejected"
        int approver_id FK "승인자 (Nullable)"
        datetime created_at
    }
```

---

## 2. 테이블 생성 스키마 (DDL)

MySQL 기준의 테이블 생성 쿼리입니다. 순서대로 실행해야 외래 키 제약조건 오류가 발생하지 않습니다.

```sql
-- 데이터베이스 생성
CREATE DATABASE IF NOT EXISTS commute_flow_v2 CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE commute_flow_v2;

-- 1. 부서 테이블 (Departments)
CREATE TABLE departments (
    id INT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(50) NOT NULL,
    code VARCHAR(20) NOT NULL UNIQUE
);

-- 2. 직원 테이블 (Employees)
CREATE TABLE employees (
    id INT AUTO_INCREMENT PRIMARY KEY,
    employee_code VARCHAR(20) NOT NULL UNIQUE COMMENT '사용자에게 보여지는 사번',
    name VARCHAR(50) NOT NULL,
    department_id INT NOT NULL,
    position VARCHAR(50) COMMENT '직급',
    email VARCHAR(100),
    join_date DATE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (department_id) REFERENCES departments(id)
);

-- 3. 출퇴근 기록 테이블 (Attendance Logs)
-- 실제 근무 현황 계산의 기초 데이터가 됩니다.
CREATE TABLE attendance_logs (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    employee_id INT NOT NULL,
    date DATE NOT NULL,
    start_time TIME,
    end_time TIME,
    status ENUM('Normal', 'Late', 'EarlyLeave', 'Absent', 'Vacation', 'Overtime') DEFAULT 'Absent',
    work_minutes INT DEFAULT 0 COMMENT '분 단위로 저장하여 계산 용이성 확보',
    overtime_minutes INT DEFAULT 0,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (employee_id) REFERENCES employees(id) ON DELETE CASCADE,
    UNIQUE KEY unique_daily_log (employee_id, date) COMMENT '한 직원은 하루에 하나의 메인 로그만 가짐'
);

-- 4. 정정 요청 테이블 (Correction Requests)
-- 직원(Requester)과 관리자(Approver), 그리고 수정 대상(Attendance Log)을 연결합니다.
CREATE TABLE correction_requests (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    requester_id INT NOT NULL COMMENT '요청자 ID',
    attendance_log_id BIGINT COMMENT '기존 기록을 수정하는 경우 연결',
    target_date DATE NOT NULL COMMENT '기록이 아예 없는 날짜에 대한 요청일 경우 필요',
    current_value VARCHAR(255) COMMENT '변경 전 상태 스냅샷',
    requested_value VARCHAR(255) COMMENT '변경 후 희망 값',
    reason TEXT,
    status ENUM('Pending', 'Approved', 'Rejected') DEFAULT 'Pending',
    approver_id INT COMMENT '승인/반려 처리한 관리자 ID',
    processed_at DATETIME,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (requester_id) REFERENCES employees(id) ON DELETE CASCADE,
    FOREIGN KEY (attendance_log_id) REFERENCES attendance_logs(id) ON DELETE SET NULL,
    FOREIGN KEY (approver_id) REFERENCES employees(id) ON DELETE SET NULL
);
```

---

## 3. 연결된 샘플 데이터 입력 (DML)

부서 -> 직원 -> 로그 -> 요청 순으로 데이터가 연결되어 들어갑니다.

```sql
-- 1. 부서 생성
INSERT INTO departments (name, code) VALUES 
('개발팀', 'DEV'), ('디자인팀', 'DES'), ('인사팀', 'HR'), ('마케팅팀', 'MKT');

-- 2. 직원 생성
INSERT INTO employees (employee_code, name, department_id, position) VALUES 
('E001', '홍길동', 1, '팀장'), -- 개발팀
('E002', '김철수', 2, '사원'), -- 디자인팀
('E003', '이순신', 3, '부장'), -- 인사팀 (관리자 역할)
('E004', '박서연', 4, '대리'); -- 마케팅팀

-- 3. 출퇴근 기록 생성 (2023-10-26 기준)
INSERT INTO attendance_logs (employee_id, date, start_time, end_time, status, work_minutes) VALUES
(1, '2023-10-26', '08:52:00', '18:05:00', 'Normal', 553), -- 홍길동
(2, '2023-10-26', '09:15:00', '18:10:00', 'Late', 535),   -- 김철수 (지각)
(3, '2023-10-26', '08:50:00', '19:00:00', 'Overtime', 610); -- 이순신

-- 4. 정정 요청 생성 (서로 연결됨)
INSERT INTO correction_requests 
(requester_id, attendance_log_id, target_date, current_value, requested_value, reason, status, approver_id) 
VALUES 
-- 김철수(2)가 본인의 10-26 지각 기록(Log ID 자동매핑 필요하지만 예시로 2번이라 가정)에 대해 정정 요청
(2, 2, '2023-10-26', '09:15 출근 (지각)', '09:00 출근 (정상)', '지하철 연착', 'Pending', NULL),
-- 박서연(4)이 기록이 없는 날짜에 대해 생성 요청
(4, NULL, '2023-10-26', '기록 없음', '09:00 - 18:00 (외근)', '거래처 미팅', 'Approved', 3); -- 이순신(3)이 승인
```

---

## 4. 페이지별 활용 쿼리 (실제 서비스 로직)

모든 페이지는 위 테이블들을 `JOIN`하여 데이터를 가져옵니다.

### A. 출퇴근 기록 관리 페이지 (Attendance Records)
직원 정보와 부서명을 함께 조회합니다.

```sql
SELECT 
    l.id,
    l.date,
    e.name AS employee_name,
    d.name AS department_name,
    TIME_FORMAT(l.start_time, '%H:%i') AS start_time,
    TIME_FORMAT(l.end_time, '%H:%i') AS end_time,
    FLOOR(l.work_minutes / 60) AS hours,
    MOD(l.work_minutes, 60) AS minutes,
    l.status
FROM attendance_logs l
JOIN employees e ON l.employee_id = e.id
JOIN departments d ON e.department_id = d.id
ORDER BY l.date DESC, e.name ASC;
```

### B. 근무 현황 조회 페이지 (Work Status)
**핵심 연결:** `attendance_logs`를 직원별로 집계(Aggregate)하여 보여줍니다.

```sql
SELECT 
    e.name,
    d.name AS department,
    COUNT(l.id) AS total_days,
    SUM(l.work_minutes) / 60 AS total_hours,
    SUM(CASE WHEN l.status = 'Overtime' THEN l.overtime_minutes ELSE 0 END) AS overtime_total,
    SUM(CASE WHEN l.status = 'Late' OR l.status = 'Absent' THEN 1 ELSE 0 END) AS penalty_count
FROM employees e
JOIN departments d ON e.department_id = d.id
LEFT JOIN attendance_logs l ON e.id = l.employee_id 
    AND l.date BETWEEN '2023-10-01' AND '2023-10-31' -- 조회 기간
GROUP BY e.id, e.name, d.name;
```

### C. 출퇴근 정정 관리 페이지 (Correction Requests)
요청자(`requester`)와 승인자(`approver`) 정보를 모두 `employees` 테이블에서 가져옵니다.

```sql
SELECT 
    r.id,
    r.target_date,
    req.name AS requester_name,    -- 요청자 이름
    req_dept.name AS department,   -- 요청자 부서
    r.current_value,
    r.requested_value,
    r.status,
    app.name AS approver_name      -- 승인자 이름 (Self Join)
FROM correction_requests r
JOIN employees req ON r.requester_id = req.id
JOIN departments req_dept ON req.department_id = req_dept.id
LEFT JOIN employees app ON r.approver_id = app.id -- 승인자가 아직 없을 수 있으므로 LEFT JOIN
ORDER BY r.created_at DESC;
```

### D. 대시보드 (Dashboard)
위의 모든 테이블을 요약하여 차트 데이터를 생성합니다.

```sql
-- 부서별 지각/결근 통계 (부서 테이블 - 직원 테이블 - 로그 테이블 연결)
SELECT 
    d.name AS department_name,
    COUNT(CASE WHEN l.status = 'Late' THEN 1 END) AS late_count,
    COUNT(CASE WHEN l.status = 'Absent' THEN 1 END) AS absent_count
FROM departments d
JOIN employees e ON d.id = e.department_id
JOIN attendance_logs l ON e.id = l.employee_id
WHERE l.date = CURRENT_DATE
GROUP BY d.name;
```
