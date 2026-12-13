/*
  Mock ฐานข้อมูล SAP Business One บน SQL Server (เฉพาะคอลัมน์ที่ sync ใช้)
  ใช้ทดสอบ sync_sap.py โดยไม่ต้องมี SAP จริง

  sqlcmd -S localhost,1433 -U sa -P "Your_strong_Passw0rd" -C -i mock_sap.sql
*/
IF DB_ID('SBODEMO') IS NULL CREATE DATABASE SBODEMO;
GO
USE SBODEMO;
GO

IF OBJECT_ID('RDR1') IS NOT NULL DROP TABLE RDR1;
IF OBJECT_ID('ORDR') IS NOT NULL DROP TABLE ORDR;
IF OBJECT_ID('OITM') IS NOT NULL DROP TABLE OITM;
GO

-- สินค้า (Item Master Data)
CREATE TABLE OITM (
    ItemCode   NVARCHAR(50)  NOT NULL PRIMARY KEY,
    ItemName   NVARCHAR(200) NULL,
    FrgnName   NVARCHAR(200) NULL,
    ItmsGrpCod SMALLINT      NOT NULL,
    OnHand     NUMERIC(19,6) NOT NULL DEFAULT 0,
    validFor   CHAR(1)       NOT NULL DEFAULT 'Y',
    frozenFor  CHAR(1)       NOT NULL DEFAULT 'N',
    UpdateDate DATETIME      NULL
);
CREATE INDEX IX_OITM_UpdateDate ON OITM (UpdateDate);

-- Sales Order หัวเอกสาร
CREATE TABLE ORDR (
    DocEntry   INT IDENTITY(1,1) PRIMARY KEY,
    DocNum     INT           NOT NULL,
    CardCode   NVARCHAR(15)  NOT NULL,
    CardName   NVARCHAR(100) NULL,
    DocDate    DATETIME      NOT NULL,
    DocDueDate DATETIME      NULL,
    DocTotal   NUMERIC(19,6) NOT NULL,
    DocCur     NVARCHAR(3)   NULL,
    DocStatus  CHAR(1)       NOT NULL DEFAULT 'O',
    CANCELED   CHAR(1)       NOT NULL DEFAULT 'N',
    UpdateDate DATETIME      NULL
);
CREATE INDEX IX_ORDR_UpdateDate ON ORDR (UpdateDate);

-- Sales Order รายการ
CREATE TABLE RDR1 (
    DocEntry   INT           NOT NULL REFERENCES ORDR(DocEntry),
    LineNum    INT           NOT NULL,
    ItemCode   NVARCHAR(50)  NULL,
    Dscription NVARCHAR(200) NULL,
    Quantity   NUMERIC(19,6) NOT NULL,
    Price      NUMERIC(19,6) NOT NULL,
    LineTotal  NUMERIC(19,6) NOT NULL,
    PRIMARY KEY (DocEntry, LineNum)
);
GO

INSERT INTO OITM (ItemCode, ItemName, FrgnName, ItmsGrpCod, OnHand, validFor, frozenFor, UpdateDate) VALUES
 (N'PK-AB-001', N'ถุงลมกันกระแทกในตู้คอนเทนเนอร์', N'Cargo Air Bag',          101, 1350, 'Y', 'N', GETDATE()),
 (N'PK-PL-005', N'พาเลทพลาสติก HDPE',             N'HDPE Plastic Pallet',    103,  580, 'Y', 'N', GETDATE()),
 (N'MH-PT-001', N'รถลากพาเลทไฟฟ้า',               N'Electric Pallet Truck',  201,   19, 'Y', 'N', GETDATE()),
 (N'WH-SF-005', N'เสากันชนเหล็ก',                  N'Steel Safety Bollard',   304,  160, 'Y', 'N', GETDATE()),
 (N'PK-ST-010', N'สายรัดพลาสติก PP',               N'PP Strapping Band',      101, 2400, 'Y', 'N', GETDATE()),
 (N'MH-HT-011', N'รถเข็นถังน้ำมัน',                N'Drum Trolley',           202,   35, 'Y', 'N', GETDATE()),
 (N'WH-OLD-99', N'สินค้าเลิกขาย',                  N'Discontinued Item',      301,    0, 'N', 'N', GETDATE());

INSERT INTO ORDR (DocNum, CardCode, CardName, DocDate, DocDueDate, DocTotal, DocCur, DocStatus, CANCELED, UpdateDate) VALUES
 (1001, N'C0001', N'บริษัท ตัวอย่างโลจิสติกส์ จำกัด', DATEADD(day,-5,GETDATE()), DATEADD(day,2,GETDATE()),  29000, 'THB', 'O', 'N', GETDATE()),
 (1002, N'C0002', N'บริษัท สยามฟู้ดแพ็ค จำกัด',      DATEADD(day,-3,GETDATE()), DATEADD(day,4,GETDATE()), 136000, 'THB', 'O', 'N', GETDATE()),
 (1003, N'C0003', N'โรงแรมริมน้ำ',                   DATEADD(day,-1,GETDATE()), DATEADD(day,6,GETDATE()),  24500, 'THB', 'C', 'N', GETDATE());

INSERT INTO RDR1 (DocEntry, LineNum, ItemCode, Dscription, Quantity, Price, LineTotal) VALUES
 (1, 0, N'PK-PL-005', N'พาเลทพลาสติก HDPE', 20, 1450,  29000),
 (2, 0, N'MH-PT-001', N'รถลากพาเลทไฟฟ้า',     2, 68000, 136000),
 (3, 0, N'WH-SF-005', N'เสากันชนเหล็ก',      10, 2450,  24500);
GO

-- user อ่านอย่างเดียวสำหรับ sync
IF NOT EXISTS (SELECT 1 FROM sys.server_principals WHERE name = 'sync_reader')
    CREATE LOGIN sync_reader WITH PASSWORD = 'ChangeMe!123', CHECK_POLICY = OFF;
GO
IF NOT EXISTS (SELECT 1 FROM sys.database_principals WHERE name = 'sync_reader')
    CREATE USER sync_reader FOR LOGIN sync_reader;
ALTER ROLE db_datareader ADD MEMBER sync_reader;
GO
