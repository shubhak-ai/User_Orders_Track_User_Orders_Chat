USE [master]
GO
/****** Object:  Database [HeiBuddyServices]    Script Date: 15-02-2026 20:06:58 ******/
CREATE DATABASE [HeiBuddyServices]
 CONTAINMENT = NONE
 ON  PRIMARY 
( NAME = N'HeiBuddyServices', FILENAME = N'D:\rdsdbdata\DATA\HeiBuddyServices.mdf' , SIZE = 102400KB , MAXSIZE = UNLIMITED, FILEGROWTH = 10%)
 LOG ON 
( NAME = N'HeiBuddyServices_log', FILENAME = N'D:\rdsdbdata\DATA\HeiBuddyServices_log.ldf' , SIZE = 9216KB , MAXSIZE = 2048GB , FILEGROWTH = 10%)
 WITH CATALOG_COLLATION = DATABASE_DEFAULT
GO
ALTER DATABASE [HeiBuddyServices] SET COMPATIBILITY_LEVEL = 150
GO
IF (1 = FULLTEXTSERVICEPROPERTY('IsFullTextInstalled'))
begin
EXEC [HeiBuddyServices].[dbo].[sp_fulltext_database] @action = 'enable'
end
GO
ALTER DATABASE [HeiBuddyServices] SET ANSI_NULL_DEFAULT OFF 
GO
ALTER DATABASE [HeiBuddyServices] SET ANSI_NULLS OFF 
GO
ALTER DATABASE [HeiBuddyServices] SET ANSI_PADDING OFF 
GO
ALTER DATABASE [HeiBuddyServices] SET ANSI_WARNINGS OFF 
GO
ALTER DATABASE [HeiBuddyServices] SET ARITHABORT OFF 
GO
ALTER DATABASE [HeiBuddyServices] SET AUTO_CLOSE OFF 
GO
ALTER DATABASE [HeiBuddyServices] SET AUTO_SHRINK OFF 
GO
ALTER DATABASE [HeiBuddyServices] SET AUTO_UPDATE_STATISTICS ON 
GO
ALTER DATABASE [HeiBuddyServices] SET CURSOR_CLOSE_ON_COMMIT OFF 
GO
ALTER DATABASE [HeiBuddyServices] SET CURSOR_DEFAULT  GLOBAL 
GO
ALTER DATABASE [HeiBuddyServices] SET CONCAT_NULL_YIELDS_NULL OFF 
GO
ALTER DATABASE [HeiBuddyServices] SET NUMERIC_ROUNDABORT OFF 
GO
ALTER DATABASE [HeiBuddyServices] SET QUOTED_IDENTIFIER OFF 
GO
ALTER DATABASE [HeiBuddyServices] SET RECURSIVE_TRIGGERS OFF 
GO
ALTER DATABASE [HeiBuddyServices] SET  DISABLE_BROKER 
GO
ALTER DATABASE [HeiBuddyServices] SET AUTO_UPDATE_STATISTICS_ASYNC OFF 
GO
ALTER DATABASE [HeiBuddyServices] SET DATE_CORRELATION_OPTIMIZATION OFF 
GO
ALTER DATABASE [HeiBuddyServices] SET TRUSTWORTHY OFF 
GO
ALTER DATABASE [HeiBuddyServices] SET ALLOW_SNAPSHOT_ISOLATION OFF 
GO
ALTER DATABASE [HeiBuddyServices] SET PARAMETERIZATION SIMPLE 
GO
ALTER DATABASE [HeiBuddyServices] SET READ_COMMITTED_SNAPSHOT OFF 
GO
ALTER DATABASE [HeiBuddyServices] SET HONOR_BROKER_PRIORITY OFF 
GO
ALTER DATABASE [HeiBuddyServices] SET RECOVERY FULL 
GO
ALTER DATABASE [HeiBuddyServices] SET  MULTI_USER 
GO
ALTER DATABASE [HeiBuddyServices] SET PAGE_VERIFY CHECKSUM  
GO
ALTER DATABASE [HeiBuddyServices] SET DB_CHAINING OFF 
GO
ALTER DATABASE [HeiBuddyServices] SET FILESTREAM( NON_TRANSACTED_ACCESS = OFF ) 
GO
ALTER DATABASE [HeiBuddyServices] SET TARGET_RECOVERY_TIME = 0 SECONDS 
GO
ALTER DATABASE [HeiBuddyServices] SET DELAYED_DURABILITY = DISABLED 
GO
ALTER DATABASE [HeiBuddyServices] SET ACCELERATED_DATABASE_RECOVERY = OFF  
GO
ALTER DATABASE [HeiBuddyServices] SET QUERY_STORE = OFF
GO
USE [HeiBuddyServices]
GO
/****** Object:  User [admin]    Script Date: 15-02-2026 20:06:59 ******/
CREATE USER [admin] FOR LOGIN [admin] WITH DEFAULT_SCHEMA=[dbo]
GO
ALTER ROLE [db_owner] ADD MEMBER [admin]
GO
/****** Object:  Schema [Audit]    Script Date: 15-02-2026 20:06:59 ******/
CREATE SCHEMA [Audit]
GO
/****** Object:  Schema [Chat]    Script Date: 15-02-2026 20:06:59 ******/
CREATE SCHEMA [Chat]
GO
/****** Object:  Schema [Customer]    Script Date: 15-02-2026 20:06:59 ******/
CREATE SCHEMA [Customer]
GO
/****** Object:  Schema [Partner]    Script Date: 15-02-2026 20:06:59 ******/
CREATE SCHEMA [Partner]
GO
/****** Object:  Schema [Vendor]    Script Date: 15-02-2026 20:06:59 ******/
CREATE SCHEMA [Vendor]
GO
/****** Object:  UserDefinedTableType [Audit].[UDT_UserRating]    Script Date: 15-02-2026 20:06:59 ******/
CREATE TYPE [Audit].[UDT_UserRating] AS TABLE(
	[UserRatingId] [uniqueidentifier] NULL,
	[UserId] [uniqueidentifier] NOT NULL,
	[OrderId] [uniqueidentifier] NOT NULL,
	[VendorId] [uniqueidentifier] NULL,
	[ProductId] [uniqueidentifier] NULL,
	[VendorRating] [decimal](12, 2) NULL,
	[ProductRating] [decimal](12, 2) NULL,
	[ReviewComments] [nvarchar](max) NULL
)
GO
/****** Object:  UserDefinedTableType [Customer].[UDT_Orders]    Script Date: 15-02-2026 20:06:59 ******/
CREATE TYPE [Customer].[UDT_Orders] AS TABLE(
	[OrderId] [uniqueidentifier] NULL,
	[OrderName] [nvarchar](150) NULL,
	[ProductId] [uniqueidentifier] NULL,
	[PartnerId] [uniqueidentifier] NULL,
	[VendorId] [uniqueidentifier] NULL,
	[UserId] [uniqueidentifier] NULL,
	[PaymentId] [uniqueidentifier] NULL,
	[OrderStatus] [nvarchar](50) NULL,
	[RiskLevel] [nvarchar](20) NULL,
	[IsBlocked] [bit] NULL
)
GO
/****** Object:  UserDefinedTableType [dbo].[ApprovalDetailsType]    Script Date: 15-02-2026 20:06:59 ******/
CREATE TYPE [dbo].[ApprovalDetailsType] AS TABLE(
	[ApprovalMode] [nvarchar](10) NULL,
	[EntityType] [nvarchar](10) NULL
)
GO
/****** Object:  UserDefinedTableType [dbo].[ComplianceDocumentType]    Script Date: 15-02-2026 20:06:59 ******/
CREATE TYPE [dbo].[ComplianceDocumentType] AS TABLE(
	[DocumentType] [nvarchar](50) NULL,
	[DocumentContent] [varbinary](max) NULL,
	[Status] [nvarchar](20) NULL
)
GO
/****** Object:  UserDefinedTableType [dbo].[EntityDetailsType]    Script Date: 15-02-2026 20:06:59 ******/
CREATE TYPE [dbo].[EntityDetailsType] AS TABLE(
	[EntityName] [nvarchar](150) NOT NULL,
	[Country] [nvarchar](50) NULL,
	[State] [nvarchar](50) NULL,
	[City] [nvarchar](50) NULL,
	[Address] [nvarchar](500) NULL,
	[RiskLevel] [nvarchar](20) NULL,
	[Longitude] [decimal](20, 16) NULL,
	[Latitude] [decimal](20, 16) NULL
)
GO
/****** Object:  UserDefinedTableType [dbo].[EntityVendorDetailsType]    Script Date: 15-02-2026 20:06:59 ******/
CREATE TYPE [dbo].[EntityVendorDetailsType] AS TABLE(
	[TaxId] [nvarchar](150) NULL,
	[IdentifierId] [nvarchar](150) NULL,
	[IdentifierType] [nvarchar](150) NULL
)
GO
/****** Object:  UserDefinedTableType [dbo].[PaymentDetailsType]    Script Date: 15-02-2026 20:06:59 ******/
CREATE TYPE [dbo].[PaymentDetailsType] AS TABLE(
	[Amount] [decimal](10, 2) NULL,
	[Currency] [nvarchar](10) NULL,
	[Gateway] [nvarchar](200) NULL,
	[PaymentStatus] [nvarchar](20) NULL
)
GO
/****** Object:  UserDefinedTableType [dbo].[ProductDetailsType]    Script Date: 15-02-2026 20:06:59 ******/
CREATE TYPE [dbo].[ProductDetailsType] AS TABLE(
	[ProductId] [uniqueidentifier] NULL,
	[ProductPricing] [decimal](12, 2) NULL,
	[RiskLevel] [nvarchar](20) NULL,
	[IsAvailable] [bit] NULL,
	[IsProductServiceable] [bit] NULL,
	[SurgeCharge] [decimal](12, 2) NULL,
	[Tax] [decimal](12, 2) NULL
)
GO
/****** Object:  UserDefinedTableType [dbo].[SubscriptionDetailsType]    Script Date: 15-02-2026 20:06:59 ******/
CREATE TYPE [dbo].[SubscriptionDetailsType] AS TABLE(
	[PlanType] [nvarchar](20) NULL,
	[OrderId] [nvarchar](200) NOT NULL
)
GO
/****** Object:  UserDefinedTableType [dbo].[VendorDetailsType]    Script Date: 15-02-2026 20:06:59 ******/
CREATE TYPE [dbo].[VendorDetailsType] AS TABLE(
	[PrimaryContactName] [nvarchar](100) NULL,
	[Phone] [nvarchar](20) NULL,
	[Email] [nvarchar](100) NULL,
	[CategoryId] [uniqueidentifier] NULL,
	[SubCategoryId] [uniqueidentifier] NULL,
	[WorkingDays] [varchar](200) NULL,
	[WorkingHours] [varchar](20) NULL,
	[ServiceType] [nvarchar](1500) NULL,
	[ServiceStatusProvision] [nvarchar](800) NULL,
	[CongnitoId] [varchar](100) NULL
)
GO
/****** Object:  Table [Audit].[AdminUsers]    Script Date: 15-02-2026 20:06:59 ******/
SET ANSI_NULLS ON
GO
SET QUOTED_IDENTIFIER ON
GO
CREATE TABLE [Audit].[AdminUsers](
	[AdminUserId] [uniqueidentifier] NOT NULL,
	[CognitoUserId] [nvarchar](100) NOT NULL,
	[Phone] [nvarchar](20) NOT NULL,
	[Email] [nvarchar](100) NULL,
	[Status] [nvarchar](20) NULL,
	[CreatedDate] [datetime2](7) NULL,
	[ModifiedDate] [datetime2](7) NULL,
	[RowStamp] [datetime2](7) NULL,
	[AuditVersion] [timestamp] NOT NULL,
 CONSTRAINT [PK_Users] PRIMARY KEY CLUSTERED 
(
	[AdminUserId] ASC
)WITH (PAD_INDEX = OFF, STATISTICS_NORECOMPUTE = OFF, IGNORE_DUP_KEY = OFF, ALLOW_ROW_LOCKS = ON, ALLOW_PAGE_LOCKS = ON, OPTIMIZE_FOR_SEQUENTIAL_KEY = ON) ON [PRIMARY]
) ON [PRIMARY]
GO
/****** Object:  Table [Audit].[AuditLogs]    Script Date: 15-02-2026 20:06:59 ******/
SET ANSI_NULLS ON
GO
SET QUOTED_IDENTIFIER ON
GO
CREATE TABLE [Audit].[AuditLogs](
	[LogId] [uniqueidentifier] NOT NULL,
	[ActorType] [nvarchar](20) NULL,
	[Action] [nvarchar](100) NULL,
	[Entity] [nvarchar](50) NULL,
	[EntityId] [uniqueidentifier] NULL,
	[Metadata] [nvarchar](max) NULL,
	[CreatedDate] [datetime2](7) NULL,
	[ModifiedDate] [datetime2](7) NULL,
	[RowStamp] [datetime2](7) NULL,
	[AuditVersion] [timestamp] NOT NULL,
 CONSTRAINT [PK_AuditLogs] PRIMARY KEY CLUSTERED 
(
	[LogId] ASC
)WITH (PAD_INDEX = OFF, STATISTICS_NORECOMPUTE = OFF, IGNORE_DUP_KEY = OFF, ALLOW_ROW_LOCKS = ON, ALLOW_PAGE_LOCKS = ON, OPTIMIZE_FOR_SEQUENTIAL_KEY = ON) ON [PRIMARY]
) ON [PRIMARY] TEXTIMAGE_ON [PRIMARY]
GO
/****** Object:  Table [Audit].[BuddyScore]    Script Date: 15-02-2026 20:06:59 ******/
SET ANSI_NULLS ON
GO
SET QUOTED_IDENTIFIER ON
GO
CREATE TABLE [Audit].[BuddyScore](
	[VendorId] [uniqueidentifier] NOT NULL,
	[TotalScore] [int] NULL,
	[TrustTier] [nvarchar](20) NULL,
	[BehavioralIntegrity] [int] NOT NULL,
	[UsageConsistency] [int] NOT NULL,
	[DocumentConfidence] [int] NOT NULL,
	[DeliveryReliability] [int] NOT NULL,
	[YearsYield] [int] NOT NULL,
	[IsReliableTrustee] [bit] NOT NULL,
	[LastCalculatedAt] [datetime2](7) NULL,
	[CreatedDate] [datetime2](7) NULL,
	[ModifiedDate] [datetime2](7) NULL,
	[RowStamp] [datetime2](7) NULL,
	[AuditVersion] [timestamp] NOT NULL,
 CONSTRAINT [PK_BuddyScore] PRIMARY KEY CLUSTERED 
(
	[VendorId] ASC
)WITH (PAD_INDEX = OFF, STATISTICS_NORECOMPUTE = OFF, IGNORE_DUP_KEY = OFF, ALLOW_ROW_LOCKS = ON, ALLOW_PAGE_LOCKS = ON, OPTIMIZE_FOR_SEQUENTIAL_KEY = OFF) ON [PRIMARY]
) ON [PRIMARY]
GO
/****** Object:  Table [Audit].[Category]    Script Date: 15-02-2026 20:06:59 ******/
SET ANSI_NULLS ON
GO
SET QUOTED_IDENTIFIER ON
GO
CREATE TABLE [Audit].[Category](
	[CategoryId] [uniqueidentifier] NOT NULL,
	[CategoryName] [nvarchar](150) NOT NULL,
	[RiskLevel] [nvarchar](20) NULL,
	[IsBlocked] [bit] NULL,
	[CreatedDate] [datetime2](7) NULL,
	[ModifiedDate] [datetime2](7) NULL,
	[RowStamp] [datetime2](7) NULL,
	[AuditVersion] [timestamp] NOT NULL,
 CONSTRAINT [PK_Category] PRIMARY KEY CLUSTERED 
(
	[CategoryId] ASC
)WITH (PAD_INDEX = OFF, STATISTICS_NORECOMPUTE = OFF, IGNORE_DUP_KEY = OFF, ALLOW_ROW_LOCKS = ON, ALLOW_PAGE_LOCKS = ON, OPTIMIZE_FOR_SEQUENTIAL_KEY = ON) ON [PRIMARY]
) ON [PRIMARY]
GO
/****** Object:  Table [Audit].[CategoryEntityType]    Script Date: 15-02-2026 20:06:59 ******/
SET ANSI_NULLS ON
GO
SET QUOTED_IDENTIFIER ON
GO
CREATE TABLE [Audit].[CategoryEntityType](
	[CategoryEntityTypeId] [uniqueidentifier] NOT NULL,
	[CategoryId] [uniqueidentifier] NOT NULL,
	[EntityTypeId] [uniqueidentifier] NOT NULL,
	[CreatedDate] [datetime2](7) NULL,
	[ModifiedDate] [datetime2](7) NULL,
	[RowStamp] [datetime2](7) NULL,
 CONSTRAINT [PK_CategoryEntityType] PRIMARY KEY CLUSTERED 
(
	[CategoryEntityTypeId] ASC
)WITH (PAD_INDEX = OFF, STATISTICS_NORECOMPUTE = OFF, IGNORE_DUP_KEY = OFF, ALLOW_ROW_LOCKS = ON, ALLOW_PAGE_LOCKS = ON, OPTIMIZE_FOR_SEQUENTIAL_KEY = OFF) ON [PRIMARY],
 CONSTRAINT [UQ_Category_EntityType] UNIQUE NONCLUSTERED 
(
	[CategoryId] ASC,
	[EntityTypeId] ASC
)WITH (PAD_INDEX = OFF, STATISTICS_NORECOMPUTE = OFF, IGNORE_DUP_KEY = OFF, ALLOW_ROW_LOCKS = ON, ALLOW_PAGE_LOCKS = ON, OPTIMIZE_FOR_SEQUENTIAL_KEY = OFF) ON [PRIMARY]
) ON [PRIMARY]
GO
/****** Object:  Table [Audit].[EntityType]    Script Date: 15-02-2026 20:06:59 ******/
SET ANSI_NULLS ON
GO
SET QUOTED_IDENTIFIER ON
GO
CREATE TABLE [Audit].[EntityType](
	[EntityTypeId] [uniqueidentifier] NOT NULL,
	[EntityTypeName] [nvarchar](50) NULL,
	[CreatedDate] [datetime] NULL,
	[ModifiedDate] [datetime] NULL,
	[RowStamp] [datetime] NULL,
	[AuditVersion] [datetime] NULL,
 CONSTRAINT [PK_EntityType] PRIMARY KEY CLUSTERED 
(
	[EntityTypeId] ASC
)WITH (PAD_INDEX = OFF, STATISTICS_NORECOMPUTE = OFF, IGNORE_DUP_KEY = OFF, ALLOW_ROW_LOCKS = ON, ALLOW_PAGE_LOCKS = ON, OPTIMIZE_FOR_SEQUENTIAL_KEY = ON) ON [PRIMARY]
) ON [PRIMARY]
GO
/****** Object:  Table [Audit].[PartnerComplianceDocuments]    Script Date: 15-02-2026 20:06:59 ******/
SET ANSI_NULLS ON
GO
SET QUOTED_IDENTIFIER ON
GO
CREATE TABLE [Audit].[PartnerComplianceDocuments](
	[DocumentId] [uniqueidentifier] NOT NULL,
	[EntityId] [uniqueidentifier] NOT NULL,
	[DocumentType] [nvarchar](50) NULL,
	[Status] [nvarchar](20) NULL,
	[VerifiedBy] [uniqueidentifier] NULL,
	[CreatedDate] [datetime2](7) NULL,
	[ModifiedDate] [datetime2](7) NULL,
	[RowStamp] [datetime2](7) NULL,
	[AuditVersion] [timestamp] NOT NULL,
 CONSTRAINT [PK_PartnerComplianceDocuments] PRIMARY KEY CLUSTERED 
(
	[DocumentId] ASC
)WITH (PAD_INDEX = OFF, STATISTICS_NORECOMPUTE = OFF, IGNORE_DUP_KEY = OFF, ALLOW_ROW_LOCKS = ON, ALLOW_PAGE_LOCKS = ON, OPTIMIZE_FOR_SEQUENTIAL_KEY = ON) ON [PRIMARY]
) ON [PRIMARY]
GO
/****** Object:  Table [Audit].[PartnerPayments]    Script Date: 15-02-2026 20:06:59 ******/
SET ANSI_NULLS ON
GO
SET QUOTED_IDENTIFIER ON
GO
CREATE TABLE [Audit].[PartnerPayments](
	[PartnerPaymentId] [uniqueidentifier] NOT NULL,
	[SubscriptionId] [uniqueidentifier] NOT NULL,
	[Amount] [decimal](10, 2) NULL,
	[Currency] [nvarchar](10) NULL,
	[Gateway] [nvarchar](50) NULL,
	[PaymentStatus] [nvarchar](20) NULL,
	[CreatedDate] [datetime2](7) NULL,
	[ModifiedDate] [datetime2](7) NULL,
	[RowStamp] [datetime2](7) NULL,
	[AuditVersion] [timestamp] NOT NULL,
 CONSTRAINT [PK_Payments] PRIMARY KEY CLUSTERED 
(
	[PartnerPaymentId] ASC
)WITH (PAD_INDEX = OFF, STATISTICS_NORECOMPUTE = OFF, IGNORE_DUP_KEY = OFF, ALLOW_ROW_LOCKS = ON, ALLOW_PAGE_LOCKS = ON, OPTIMIZE_FOR_SEQUENTIAL_KEY = ON) ON [PRIMARY]
) ON [PRIMARY]
GO
/****** Object:  Table [Audit].[PartnerSubscriptions]    Script Date: 15-02-2026 20:06:59 ******/
SET ANSI_NULLS ON
GO
SET QUOTED_IDENTIFIER ON
GO
CREATE TABLE [Audit].[PartnerSubscriptions](
	[PartnerSubscriptionId] [uniqueidentifier] NOT NULL,
	[PartnerId] [uniqueidentifier] NOT NULL,
	[PlanType] [nvarchar](20) NULL,
	[Status] [nvarchar](20) NULL,
	[StartDate] [date] NULL,
	[EndDate] [date] NULL,
	[CreatedDate] [datetime2](7) NULL,
	[ModifiedDate] [datetime2](7) NULL,
	[RowStamp] [datetime2](7) NULL,
	[AuditVersion] [timestamp] NOT NULL,
 CONSTRAINT [PK_PartnerSubscriptions] PRIMARY KEY CLUSTERED 
(
	[PartnerSubscriptionId] ASC
)WITH (PAD_INDEX = OFF, STATISTICS_NORECOMPUTE = OFF, IGNORE_DUP_KEY = OFF, ALLOW_ROW_LOCKS = ON, ALLOW_PAGE_LOCKS = ON, OPTIMIZE_FOR_SEQUENTIAL_KEY = ON) ON [PRIMARY]
) ON [PRIMARY]
GO
/****** Object:  Table [Audit].[Product]    Script Date: 15-02-2026 20:06:59 ******/
SET ANSI_NULLS ON
GO
SET QUOTED_IDENTIFIER ON
GO
CREATE TABLE [Audit].[Product](
	[ProductId] [uniqueidentifier] NOT NULL,
	[ProductName] [nvarchar](150) NOT NULL,
	[CategoryId] [uniqueidentifier] NOT NULL,
	[SubCategoryId] [uniqueidentifier] NOT NULL,
	[RiskLevel] [nvarchar](20) NULL,
	[IsBlocked] [bit] NULL,
	[CreatedDate] [datetime2](7) NULL,
	[ModifiedDate] [datetime2](7) NULL,
	[RowStamp] [datetime2](7) NULL,
	[AuditVersion] [timestamp] NOT NULL,
 CONSTRAINT [PK_Product] PRIMARY KEY CLUSTERED 
(
	[ProductId] ASC
)WITH (PAD_INDEX = OFF, STATISTICS_NORECOMPUTE = OFF, IGNORE_DUP_KEY = OFF, ALLOW_ROW_LOCKS = ON, ALLOW_PAGE_LOCKS = ON, OPTIMIZE_FOR_SEQUENTIAL_KEY = ON) ON [PRIMARY]
) ON [PRIMARY]
GO
/****** Object:  Table [Audit].[SubCategory]    Script Date: 15-02-2026 20:06:59 ******/
SET ANSI_NULLS ON
GO
SET QUOTED_IDENTIFIER ON
GO
CREATE TABLE [Audit].[SubCategory](
	[SubCategoryId] [uniqueidentifier] NOT NULL,
	[CategoryId] [uniqueidentifier] NOT NULL,
	[SubCategoryName] [nvarchar](150) NOT NULL,
	[RiskLevel] [nvarchar](20) NULL,
	[IsBlocked] [bit] NULL,
	[CreatedDate] [datetime2](7) NULL,
	[ModifiedDate] [datetime2](7) NULL,
	[RowStamp] [datetime2](7) NULL,
	[AuditVersion] [timestamp] NOT NULL,
 CONSTRAINT [PK_SubCategory] PRIMARY KEY CLUSTERED 
(
	[SubCategoryId] ASC
)WITH (PAD_INDEX = OFF, STATISTICS_NORECOMPUTE = OFF, IGNORE_DUP_KEY = OFF, ALLOW_ROW_LOCKS = ON, ALLOW_PAGE_LOCKS = ON, OPTIMIZE_FOR_SEQUENTIAL_KEY = ON) ON [PRIMARY]
) ON [PRIMARY]
GO
/****** Object:  Table [Audit].[UserRating]    Script Date: 15-02-2026 20:06:59 ******/
SET ANSI_NULLS ON
GO
SET QUOTED_IDENTIFIER ON
GO
CREATE TABLE [Audit].[UserRating](
	[UserRatingId] [uniqueidentifier] NOT NULL,
	[UserId] [uniqueidentifier] NOT NULL,
	[OrderId] [uniqueidentifier] NOT NULL,
	[VendorId] [uniqueidentifier] NULL,
	[ProductId] [uniqueidentifier] NULL,
	[VendorRating] [decimal](12, 2) NULL,
	[ProductRating] [decimal](12, 2) NULL,
	[ReviewComments] [nvarchar](max) NULL,
	[CreatedDate] [datetime2](7) NULL,
	[ModifiedDate] [datetime2](7) NULL,
	[RowStamp] [datetime2](7) NULL,
	[AuditVersion] [timestamp] NOT NULL,
 CONSTRAINT [PK_UserRating] PRIMARY KEY CLUSTERED 
(
	[UserRatingId] ASC
)WITH (PAD_INDEX = OFF, STATISTICS_NORECOMPUTE = OFF, IGNORE_DUP_KEY = OFF, ALLOW_ROW_LOCKS = ON, ALLOW_PAGE_LOCKS = ON, OPTIMIZE_FOR_SEQUENTIAL_KEY = OFF) ON [PRIMARY]
) ON [PRIMARY] TEXTIMAGE_ON [PRIMARY]
GO
/****** Object:  Table [Audit].[UserTypes]    Script Date: 15-02-2026 20:06:59 ******/
SET ANSI_NULLS ON
GO
SET QUOTED_IDENTIFIER ON
GO
CREATE TABLE [Audit].[UserTypes](
	[UserType] [varchar](30) NULL,
	[UserTable] [nvarchar](100) NULL,
	[MappedColumn] [nvarchar](50) NULL,
	[ConditionColumn] [nvarchar](50) NULL,
	[IsBlocked] [bit] NULL,
	[CreatedDate] [datetime2](7) NULL,
	[ModifiedDate] [datetime2](7) NULL,
	[RowStamp] [datetime2](7) NULL,
	[AuditVersion] [timestamp] NOT NULL
) ON [PRIMARY]
GO
/****** Object:  Table [Audit].[VendorApprovalDecisions]    Script Date: 15-02-2026 20:06:59 ******/
SET ANSI_NULLS ON
GO
SET QUOTED_IDENTIFIER ON
GO
CREATE TABLE [Audit].[VendorApprovalDecisions](
	[DecisionId] [uniqueidentifier] NOT NULL,
	[VendorId] [uniqueidentifier] NOT NULL,
	[CategoryId] [uniqueidentifier] NOT NULL,
	[SubCategoryId] [uniqueidentifier] NOT NULL,
	[Decision] [nvarchar](20) NULL,
	[ReasonCodes] [nvarchar](max) NULL,
	[CreatedDate] [datetime2](7) NULL,
	[ModifiedDate] [datetime2](7) NULL,
	[RowStamp] [datetime2](7) NULL,
	[AuditVersion] [timestamp] NOT NULL,
	[ApprovalMode] [nvarchar](10) NULL,
	[EntityType] [nvarchar](10) NULL,
 CONSTRAINT [PK_ApprovalDecisions] PRIMARY KEY CLUSTERED 
(
	[DecisionId] ASC
)WITH (PAD_INDEX = OFF, STATISTICS_NORECOMPUTE = OFF, IGNORE_DUP_KEY = OFF, ALLOW_ROW_LOCKS = ON, ALLOW_PAGE_LOCKS = ON, OPTIMIZE_FOR_SEQUENTIAL_KEY = ON) ON [PRIMARY]
) ON [PRIMARY] TEXTIMAGE_ON [PRIMARY]
GO
/****** Object:  Table [Audit].[VendorComplianceDocuments]    Script Date: 15-02-2026 20:06:59 ******/
SET ANSI_NULLS ON
GO
SET QUOTED_IDENTIFIER ON
GO
CREATE TABLE [Audit].[VendorComplianceDocuments](
	[DocumentId] [uniqueidentifier] NOT NULL,
	[EntityId] [uniqueidentifier] NOT NULL,
	[DocumentType] [nvarchar](50) NULL,
	[DocumnetContent] [varbinary](max) NULL,
	[Status] [nvarchar](20) NULL,
	[VerifiedBy] [uniqueidentifier] NULL,
	[CreatedDate] [datetime2](7) NULL,
	[ModifiedDate] [datetime2](7) NULL,
	[RowStamp] [datetime2](7) NULL,
	[AuditVersion] [timestamp] NOT NULL,
 CONSTRAINT [PK_ComplianceDocuments] PRIMARY KEY CLUSTERED 
(
	[DocumentId] ASC
)WITH (PAD_INDEX = OFF, STATISTICS_NORECOMPUTE = OFF, IGNORE_DUP_KEY = OFF, ALLOW_ROW_LOCKS = ON, ALLOW_PAGE_LOCKS = ON, OPTIMIZE_FOR_SEQUENTIAL_KEY = OFF) ON [PRIMARY]
) ON [PRIMARY] TEXTIMAGE_ON [PRIMARY]
GO
/****** Object:  Table [Audit].[VendorPayments]    Script Date: 15-02-2026 20:06:59 ******/
SET ANSI_NULLS ON
GO
SET QUOTED_IDENTIFIER ON
GO
CREATE TABLE [Audit].[VendorPayments](
	[VendorPaymentId] [uniqueidentifier] NOT NULL,
	[SubscriptionId] [uniqueidentifier] NOT NULL,
	[Amount] [decimal](10, 2) NULL,
	[Currency] [nvarchar](10) NULL,
	[Gateway] [nvarchar](200) NULL,
	[PaymentStatus] [nvarchar](20) NULL,
	[CreatedDate] [datetime2](7) NULL,
	[ModifiedDate] [datetime2](7) NULL,
	[RowStamp] [datetime2](7) NULL,
	[AuditVersion] [timestamp] NOT NULL,
 CONSTRAINT [PK_VendorPayments] PRIMARY KEY CLUSTERED 
(
	[VendorPaymentId] ASC
)WITH (PAD_INDEX = OFF, STATISTICS_NORECOMPUTE = OFF, IGNORE_DUP_KEY = OFF, ALLOW_ROW_LOCKS = ON, ALLOW_PAGE_LOCKS = ON, OPTIMIZE_FOR_SEQUENTIAL_KEY = OFF) ON [PRIMARY]
) ON [PRIMARY]
GO
/****** Object:  Table [Audit].[VendorSubscriptions]    Script Date: 15-02-2026 20:06:59 ******/
SET ANSI_NULLS ON
GO
SET QUOTED_IDENTIFIER ON
GO
CREATE TABLE [Audit].[VendorSubscriptions](
	[VendorSubscriptionId] [uniqueidentifier] NOT NULL,
	[VendorId] [uniqueidentifier] NOT NULL,
	[OrderId] [nvarchar](200) NOT NULL,
	[PlanType] [nvarchar](20) NULL,
	[Status] [nvarchar](20) NULL,
	[StartDate] [date] NULL,
	[EndDate] [date] NULL,
	[CreatedDate] [datetime2](7) NULL,
	[ModifiedDate] [datetime2](7) NULL,
	[RowStamp] [datetime2](7) NULL,
	[AuditVersion] [timestamp] NOT NULL,
 CONSTRAINT [PK_VendorSubscriptions] PRIMARY KEY CLUSTERED 
(
	[VendorSubscriptionId] ASC
)WITH (PAD_INDEX = OFF, STATISTICS_NORECOMPUTE = OFF, IGNORE_DUP_KEY = OFF, ALLOW_ROW_LOCKS = ON, ALLOW_PAGE_LOCKS = ON, OPTIMIZE_FOR_SEQUENTIAL_KEY = OFF) ON [PRIMARY]
) ON [PRIMARY]
GO
/****** Object:  Table [Chat].[ChatIssues]    Script Date: 15-02-2026 20:06:59 ******/
SET ANSI_NULLS ON
GO
SET QUOTED_IDENTIFIER ON
GO
CREATE TABLE [Chat].[ChatIssues](
	[ChatIssueId] [uniqueidentifier] NOT NULL,
	[ChatRoomId] [uniqueidentifier] NOT NULL,
	[RaisedByUserId] [nvarchar](255) NOT NULL,
	[RaisedByRole] [nvarchar](20) NOT NULL,
	[IssueReason] [nvarchar](20) NOT NULL,
	[IssueDescription] [nvarchar](max) NULL,
	[Resolution] [nvarchar](max) NULL,
	[ResolvedByUserId] [nvarchar](255) NULL,
	[ResolvedByRole] [nvarchar](20) NULL,
	[ResolutionRemarks] [nvarchar](max) NULL,
	[Status] [nvarchar](30) NOT NULL,
	[CreatedAt] [datetime2](7) NOT NULL,
	[ResolvedAt] [datetime2](7) NULL,
	[ConfirmedAt] [datetime2](7) NULL,
 CONSTRAINT [PK_ChatIssues] PRIMARY KEY CLUSTERED 
(
	[ChatIssueId] ASC
)WITH (PAD_INDEX = OFF, STATISTICS_NORECOMPUTE = OFF, IGNORE_DUP_KEY = OFF, ALLOW_ROW_LOCKS = ON, ALLOW_PAGE_LOCKS = ON, OPTIMIZE_FOR_SEQUENTIAL_KEY = OFF) ON [PRIMARY]
) ON [PRIMARY] TEXTIMAGE_ON [PRIMARY]
GO
/****** Object:  Table [Chat].[ChatMessages]    Script Date: 15-02-2026 20:06:59 ******/
SET ANSI_NULLS ON
GO
SET QUOTED_IDENTIFIER ON
GO
CREATE TABLE [Chat].[ChatMessages](
	[ChatMessageId] [uniqueidentifier] NOT NULL,
	[ChatRoomId] [uniqueidentifier] NOT NULL,
	[SenderId] [nvarchar](255) NOT NULL,
	[SenderRole] [nvarchar](20) NOT NULL,
	[MessageType] [nvarchar](10) NOT NULL,
	[Content] [nvarchar](max) NOT NULL,
	[CreatedAt] [datetime2](7) NOT NULL,
	[IsDeleted] [bit] NOT NULL,
PRIMARY KEY CLUSTERED 
(
	[ChatMessageId] ASC
)WITH (PAD_INDEX = OFF, STATISTICS_NORECOMPUTE = OFF, IGNORE_DUP_KEY = OFF, ALLOW_ROW_LOCKS = ON, ALLOW_PAGE_LOCKS = ON, OPTIMIZE_FOR_SEQUENTIAL_KEY = OFF) ON [PRIMARY]
) ON [PRIMARY] TEXTIMAGE_ON [PRIMARY]
GO
/****** Object:  Table [Chat].[ChatParticipants]    Script Date: 15-02-2026 20:06:59 ******/
SET ANSI_NULLS ON
GO
SET QUOTED_IDENTIFIER ON
GO
CREATE TABLE [Chat].[ChatParticipants](
	[ChatParticipantId] [uniqueidentifier] NOT NULL,
	[ChatRoomId] [uniqueidentifier] NOT NULL,
	[UserId] [nvarchar](255) NOT NULL,
	[Role] [nvarchar](20) NOT NULL,
	[JoinedAt] [datetime2](7) NOT NULL,
	[LeftAt] [datetime2](7) NULL,
PRIMARY KEY CLUSTERED 
(
	[ChatParticipantId] ASC
)WITH (PAD_INDEX = OFF, STATISTICS_NORECOMPUTE = OFF, IGNORE_DUP_KEY = OFF, ALLOW_ROW_LOCKS = ON, ALLOW_PAGE_LOCKS = ON, OPTIMIZE_FOR_SEQUENTIAL_KEY = OFF) ON [PRIMARY],
 CONSTRAINT [UQ_ChatParticipants_Room_User] UNIQUE NONCLUSTERED 
(
	[ChatRoomId] ASC,
	[UserId] ASC
)WITH (PAD_INDEX = OFF, STATISTICS_NORECOMPUTE = OFF, IGNORE_DUP_KEY = OFF, ALLOW_ROW_LOCKS = ON, ALLOW_PAGE_LOCKS = ON, OPTIMIZE_FOR_SEQUENTIAL_KEY = OFF) ON [PRIMARY]
) ON [PRIMARY]
GO
/****** Object:  Table [Chat].[ChatReadReceipts]    Script Date: 15-02-2026 20:06:59 ******/
SET ANSI_NULLS ON
GO
SET QUOTED_IDENTIFIER ON
GO
CREATE TABLE [Chat].[ChatReadReceipts](
	[ChatReadReceiptId] [uniqueidentifier] NOT NULL,
	[ChatRoomId] [uniqueidentifier] NOT NULL,
	[UserId] [nvarchar](255) NOT NULL,
	[LastReadMessageId] [uniqueidentifier] NOT NULL,
	[ReadAt] [datetime2](7) NOT NULL,
PRIMARY KEY CLUSTERED 
(
	[ChatReadReceiptId] ASC
)WITH (PAD_INDEX = OFF, STATISTICS_NORECOMPUTE = OFF, IGNORE_DUP_KEY = OFF, ALLOW_ROW_LOCKS = ON, ALLOW_PAGE_LOCKS = ON, OPTIMIZE_FOR_SEQUENTIAL_KEY = OFF) ON [PRIMARY],
 CONSTRAINT [UQ_ChatReadReceipts_Room_User] UNIQUE NONCLUSTERED 
(
	[ChatRoomId] ASC,
	[UserId] ASC
)WITH (PAD_INDEX = OFF, STATISTICS_NORECOMPUTE = OFF, IGNORE_DUP_KEY = OFF, ALLOW_ROW_LOCKS = ON, ALLOW_PAGE_LOCKS = ON, OPTIMIZE_FOR_SEQUENTIAL_KEY = OFF) ON [PRIMARY]
) ON [PRIMARY]
GO
/****** Object:  Table [Chat].[ChatRooms]    Script Date: 15-02-2026 20:06:59 ******/
SET ANSI_NULLS ON
GO
SET QUOTED_IDENTIFIER ON
GO
CREATE TABLE [Chat].[ChatRooms](
	[ChatRoomId] [uniqueidentifier] NOT NULL,
	[OrderId] [uniqueidentifier] NOT NULL,
	[Status] [nvarchar](20) NOT NULL,
	[CreatedAt] [datetime2](7) NOT NULL,
	[UpdatedAt] [datetime2](7) NOT NULL,
	[ClosedAt] [datetime2](7) NULL,
	[IssueReason] [nvarchar](20) NULL,
	[RaisedByUserId] [nvarchar](255) NULL,
PRIMARY KEY CLUSTERED 
(
	[ChatRoomId] ASC
)WITH (PAD_INDEX = OFF, STATISTICS_NORECOMPUTE = OFF, IGNORE_DUP_KEY = OFF, ALLOW_ROW_LOCKS = ON, ALLOW_PAGE_LOCKS = ON, OPTIMIZE_FOR_SEQUENTIAL_KEY = OFF) ON [PRIMARY],
 CONSTRAINT [UQ_ChatRooms_OrderId] UNIQUE NONCLUSTERED 
(
	[OrderId] ASC
)WITH (PAD_INDEX = OFF, STATISTICS_NORECOMPUTE = OFF, IGNORE_DUP_KEY = OFF, ALLOW_ROW_LOCKS = ON, ALLOW_PAGE_LOCKS = ON, OPTIMIZE_FOR_SEQUENTIAL_KEY = OFF) ON [PRIMARY]
) ON [PRIMARY]
GO
/****** Object:  Table [Customer].[DashboardContent]    Script Date: 15-02-2026 20:06:59 ******/
SET ANSI_NULLS ON
GO
SET QUOTED_IDENTIFIER ON
GO
CREATE TABLE [Customer].[DashboardContent](
	[ContentId] [uniqueidentifier] NOT NULL,
	[UserId] [uniqueidentifier] NOT NULL,
	[ContentType] [nvarchar](50) NOT NULL,
	[Title] [nvarchar](200) NULL,
	[Description] [nvarchar](1000) NULL,
	[ImageUrl] [nvarchar](500) NULL,
	[ActionType] [nvarchar](50) NULL,
	[ActionData] [nvarchar](max) NULL,
	[Priority] [int] NULL,
	[Tags] [nvarchar](500) NULL,
	[IsActive] [bit] NULL,
	[ValidFrom] [datetime2](7) NULL,
	[ValidUntil] [datetime2](7) NULL,
	[CategoryId] [uniqueidentifier] NULL,
	[ProductId] [uniqueidentifier] NULL,
	[VendorId] [uniqueidentifier] NULL,
	[PartnerId] [uniqueidentifier] NULL,
	[Metadata] [nvarchar](max) NULL,
	[CreatedDate] [datetime2](7) NULL,
	[ModifiedDate] [datetime2](7) NULL,
	[RowStamp] [datetime2](7) NULL,
	[AuditVersion] [timestamp] NOT NULL,
 CONSTRAINT [PK_DashboardContent] PRIMARY KEY CLUSTERED 
(
	[ContentId] ASC
)WITH (PAD_INDEX = OFF, STATISTICS_NORECOMPUTE = OFF, IGNORE_DUP_KEY = OFF, ALLOW_ROW_LOCKS = ON, ALLOW_PAGE_LOCKS = ON, OPTIMIZE_FOR_SEQUENTIAL_KEY = OFF) ON [PRIMARY]
) ON [PRIMARY] TEXTIMAGE_ON [PRIMARY]
GO
/****** Object:  Table [Customer].[ExploreContent]    Script Date: 15-02-2026 20:06:59 ******/
SET ANSI_NULLS ON
GO
SET QUOTED_IDENTIFIER ON
GO
CREATE TABLE [Customer].[ExploreContent](
	[ContentId] [uniqueidentifier] NOT NULL,
	[ContentType] [nvarchar](30) NOT NULL,
	[Title] [nvarchar](200) NOT NULL,
	[Subtitle] [nvarchar](300) NULL,
	[Description] [nvarchar](1000) NULL,
	[ImageUrl] [nvarchar](500) NULL,
	[BadgeText] [nvarchar](50) NULL,
	[BadgeColor] [nvarchar](20) NULL,
	[PriceFrom] [decimal](10, 2) NULL,
	[PriceTo] [decimal](10, 2) NULL,
	[Currency] [nvarchar](10) NULL,
	[DeliveryTime] [nvarchar](50) NULL,
	[DeliveryBy] [datetime2](7) NULL,
	[ButtonText] [nvarchar](50) NULL,
	[ButtonAction] [nvarchar](max) NULL,
	[DisplayOrder] [int] NULL,
	[ValidFrom] [datetime2](7) NULL,
	[ValidUntil] [datetime2](7) NULL,
	[IsActive] [bit] NULL,
	[IsFeatured] [bit] NULL,
	[TargetAudience] [nvarchar](100) NULL,
	[CategoryId] [uniqueidentifier] NULL,
	[SubCategoryId] [uniqueidentifier] NULL,
	[VendorId] [uniqueidentifier] NULL,
	[PartnerId] [uniqueidentifier] NULL,
	[ProductId] [uniqueidentifier] NULL,
	[MoodId] [uniqueidentifier] NULL,
	[NeedId] [uniqueidentifier] NULL,
	[PublishedBy] [nvarchar](20) NULL,
	[PublishedByUserId] [uniqueidentifier] NULL,
	[PublishedByVendorId] [uniqueidentifier] NULL,
	[ApprovalStatus] [nvarchar](20) NULL,
	[ApprovedBy] [uniqueidentifier] NULL,
	[ApprovedDate] [datetime2](7) NULL,
	[Metadata] [nvarchar](max) NULL,
	[Tags] [nvarchar](500) NULL,
	[ViewCount] [int] NULL,
	[ClickCount] [int] NULL,
	[CreatedDate] [datetime2](7) NULL,
	[ModifiedDate] [datetime2](7) NULL,
	[RowStamp] [datetime2](7) NULL,
	[AuditVersion] [timestamp] NOT NULL,
 CONSTRAINT [PK_ExploreContent] PRIMARY KEY CLUSTERED 
(
	[ContentId] ASC
)WITH (PAD_INDEX = OFF, STATISTICS_NORECOMPUTE = OFF, IGNORE_DUP_KEY = OFF, ALLOW_ROW_LOCKS = ON, ALLOW_PAGE_LOCKS = ON, OPTIMIZE_FOR_SEQUENTIAL_KEY = OFF) ON [PRIMARY]
) ON [PRIMARY] TEXTIMAGE_ON [PRIMARY]
GO
/****** Object:  Table [Customer].[ExploreMoods]    Script Date: 15-02-2026 20:06:59 ******/
SET ANSI_NULLS ON
GO
SET QUOTED_IDENTIFIER ON
GO
CREATE TABLE [Customer].[ExploreMoods](
	[MoodId] [uniqueidentifier] NOT NULL,
	[MoodName] [nvarchar](50) NOT NULL,
	[MoodEmoji] [nvarchar](10) NULL,
	[MoodColor] [nvarchar](20) NULL,
	[DisplayOrder] [int] NULL,
	[IsActive] [bit] NULL,
	[CreatedDate] [datetime2](7) NULL,
	[ModifiedDate] [datetime2](7) NULL,
	[RowStamp] [datetime2](7) NULL,
	[AuditVersion] [timestamp] NOT NULL,
 CONSTRAINT [PK_ExploreMoods] PRIMARY KEY CLUSTERED 
(
	[MoodId] ASC
)WITH (PAD_INDEX = OFF, STATISTICS_NORECOMPUTE = OFF, IGNORE_DUP_KEY = OFF, ALLOW_ROW_LOCKS = ON, ALLOW_PAGE_LOCKS = ON, OPTIMIZE_FOR_SEQUENTIAL_KEY = OFF) ON [PRIMARY],
 CONSTRAINT [UQ_ExploreMoods_MoodName] UNIQUE NONCLUSTERED 
(
	[MoodName] ASC
)WITH (PAD_INDEX = OFF, STATISTICS_NORECOMPUTE = OFF, IGNORE_DUP_KEY = OFF, ALLOW_ROW_LOCKS = ON, ALLOW_PAGE_LOCKS = ON, OPTIMIZE_FOR_SEQUENTIAL_KEY = OFF) ON [PRIMARY]
) ON [PRIMARY]
GO
/****** Object:  Table [Customer].[ExploreNeeds]    Script Date: 15-02-2026 20:06:59 ******/
SET ANSI_NULLS ON
GO
SET QUOTED_IDENTIFIER ON
GO
CREATE TABLE [Customer].[ExploreNeeds](
	[NeedId] [uniqueidentifier] NOT NULL,
	[NeedName] [nvarchar](50) NOT NULL,
	[NeedIcon] [nvarchar](50) NULL,
	[NeedColor] [nvarchar](20) NULL,
	[DisplayOrder] [int] NULL,
	[IsActive] [bit] NULL,
	[CreatedDate] [datetime2](7) NULL,
	[ModifiedDate] [datetime2](7) NULL,
	[RowStamp] [datetime2](7) NULL,
	[AuditVersion] [timestamp] NOT NULL,
 CONSTRAINT [PK_ExploreNeeds] PRIMARY KEY CLUSTERED 
(
	[NeedId] ASC
)WITH (PAD_INDEX = OFF, STATISTICS_NORECOMPUTE = OFF, IGNORE_DUP_KEY = OFF, ALLOW_ROW_LOCKS = ON, ALLOW_PAGE_LOCKS = ON, OPTIMIZE_FOR_SEQUENTIAL_KEY = OFF) ON [PRIMARY],
 CONSTRAINT [UQ_ExploreNeeds_NeedName] UNIQUE NONCLUSTERED 
(
	[NeedName] ASC
)WITH (PAD_INDEX = OFF, STATISTICS_NORECOMPUTE = OFF, IGNORE_DUP_KEY = OFF, ALLOW_ROW_LOCKS = ON, ALLOW_PAGE_LOCKS = ON, OPTIMIZE_FOR_SEQUENTIAL_KEY = OFF) ON [PRIMARY]
) ON [PRIMARY]
GO
/****** Object:  Table [Customer].[Orders]    Script Date: 15-02-2026 20:06:59 ******/
SET ANSI_NULLS ON
GO
SET QUOTED_IDENTIFIER ON
GO
CREATE TABLE [Customer].[Orders](
	[OrderId] [uniqueidentifier] NOT NULL,
	[OrderName] [nvarchar](150) NULL,
	[ProductId] [uniqueidentifier] NULL,
	[PartnerId] [uniqueidentifier] NULL,
	[VendorId] [uniqueidentifier] NULL,
	[UserId] [uniqueidentifier] NULL,
	[PaymentId] [uniqueidentifier] NULL,
	[OrderStatus] [nvarchar](50) NULL,
	[RiskLevel] [nvarchar](20) NULL,
	[IsBlocked] [bit] NULL,
	[CreatedDate] [datetime2](7) NULL,
	[ModifiedDate] [datetime2](7) NULL,
	[RowStamp] [datetime2](7) NULL,
	[AuditVersion] [timestamp] NOT NULL,
 CONSTRAINT [PK_Orders] PRIMARY KEY CLUSTERED 
(
	[OrderId] ASC
)WITH (PAD_INDEX = OFF, STATISTICS_NORECOMPUTE = OFF, IGNORE_DUP_KEY = OFF, ALLOW_ROW_LOCKS = ON, ALLOW_PAGE_LOCKS = ON, OPTIMIZE_FOR_SEQUENTIAL_KEY = OFF) ON [PRIMARY]
) ON [PRIMARY]
GO
/****** Object:  Table [Customer].[Payments]    Script Date: 15-02-2026 20:06:59 ******/
SET ANSI_NULLS ON
GO
SET QUOTED_IDENTIFIER ON
GO
CREATE TABLE [Customer].[Payments](
	[PaymentId] [uniqueidentifier] NOT NULL,
	[BuddyPaymentId] [nvarchar](150) NULL,
	[PaymentMode] [nvarchar](50) NULL,
	[Amount] [decimal](10, 2) NULL,
	[Currency] [nvarchar](10) NULL,
	[Gateway] [nvarchar](50) NULL,
	[PaymentStatus] [nvarchar](20) NULL,
	[CreatedDate] [datetime2](7) NULL,
	[ModifiedDate] [datetime2](7) NULL,
	[RowStamp] [datetime2](7) NULL,
	[AuditVersion] [timestamp] NOT NULL,
 CONSTRAINT [PK_Payments] PRIMARY KEY CLUSTERED 
(
	[PaymentId] ASC
)WITH (PAD_INDEX = OFF, STATISTICS_NORECOMPUTE = OFF, IGNORE_DUP_KEY = OFF, ALLOW_ROW_LOCKS = ON, ALLOW_PAGE_LOCKS = ON, OPTIMIZE_FOR_SEQUENTIAL_KEY = OFF) ON [PRIMARY]
) ON [PRIMARY]
GO
/****** Object:  Table [Customer].[UserAddress]    Script Date: 15-02-2026 20:06:59 ******/
SET ANSI_NULLS ON
GO
SET QUOTED_IDENTIFIER ON
GO
CREATE TABLE [Customer].[UserAddress](
	[AddressId] [uniqueidentifier] NOT NULL,
	[UserId] [uniqueidentifier] NOT NULL,
	[Address] [nvarchar](500) NOT NULL,
	[AddressType] [nvarchar](25) NULL,
	[AddressLine1] [nvarchar](200) NULL,
	[AddressLine2] [nvarchar](200) NULL,
	[City] [nvarchar](100) NULL,
	[State] [nvarchar](100) NULL,
	[Country] [nvarchar](100) NULL,
	[PostalCode] [nvarchar](20) NULL,
	[Latitude] [decimal](20, 16) NULL,
	[Longitude] [decimal](20, 16) NULL,
	[Location] [geography] NULL,
	[IsDefault] [bit] NULL,
	[IsActive] [bit] NULL,
	[CreatedDate] [datetime2](7) NULL,
	[ModifiedDate] [datetime2](7) NULL,
	[RowStamp] [datetime2](7) NULL,
	[AuditVersion] [timestamp] NOT NULL,
 CONSTRAINT [PK_UserAddress] PRIMARY KEY CLUSTERED 
(
	[AddressId] ASC
)WITH (PAD_INDEX = OFF, STATISTICS_NORECOMPUTE = OFF, IGNORE_DUP_KEY = OFF, ALLOW_ROW_LOCKS = ON, ALLOW_PAGE_LOCKS = ON, OPTIMIZE_FOR_SEQUENTIAL_KEY = OFF) ON [PRIMARY]
) ON [PRIMARY] TEXTIMAGE_ON [PRIMARY]
GO
/****** Object:  Table [Customer].[UserExploreInteractions]    Script Date: 15-02-2026 20:06:59 ******/
SET ANSI_NULLS ON
GO
SET QUOTED_IDENTIFIER ON
GO
CREATE TABLE [Customer].[UserExploreInteractions](
	[InteractionId] [uniqueidentifier] NOT NULL,
	[UserId] [uniqueidentifier] NOT NULL,
	[ContentId] [uniqueidentifier] NOT NULL,
	[InteractionType] [nvarchar](20) NOT NULL,
	[InteractionDate] [datetime2](7) NULL,
	[SessionId] [nvarchar](100) NULL,
	[DeviceType] [nvarchar](20) NULL,
	[CreatedDate] [datetime2](7) NULL,
 CONSTRAINT [PK_UserExploreInteractions] PRIMARY KEY CLUSTERED 
(
	[InteractionId] ASC
)WITH (PAD_INDEX = OFF, STATISTICS_NORECOMPUTE = OFF, IGNORE_DUP_KEY = OFF, ALLOW_ROW_LOCKS = ON, ALLOW_PAGE_LOCKS = ON, OPTIMIZE_FOR_SEQUENTIAL_KEY = OFF) ON [PRIMARY]
) ON [PRIMARY]
GO
/****** Object:  Table [Customer].[UserPreferences]    Script Date: 15-02-2026 20:06:59 ******/
SET ANSI_NULLS ON
GO
SET QUOTED_IDENTIFIER ON
GO
CREATE TABLE [Customer].[UserPreferences](
	[PreferenceId] [uniqueidentifier] NOT NULL,
	[UserId] [uniqueidentifier] NOT NULL,
	[PreferenceKey] [nvarchar](100) NOT NULL,
	[PreferenceValue] [nvarchar](500) NULL,
	[PreferenceType] [nvarchar](50) NULL,
	[Priority] [int] NULL,
	[IsActive] [bit] NULL,
	[CreatedDate] [datetime2](7) NULL,
	[ModifiedDate] [datetime2](7) NULL,
	[RowStamp] [datetime2](7) NULL,
	[AuditVersion] [timestamp] NOT NULL,
	[SubPreferenceType] [nvarchar](200) NULL,
 CONSTRAINT [PK_UserPreferences] PRIMARY KEY CLUSTERED 
(
	[PreferenceId] ASC
)WITH (PAD_INDEX = OFF, STATISTICS_NORECOMPUTE = OFF, IGNORE_DUP_KEY = OFF, ALLOW_ROW_LOCKS = ON, ALLOW_PAGE_LOCKS = ON, OPTIMIZE_FOR_SEQUENTIAL_KEY = OFF) ON [PRIMARY],
 CONSTRAINT [UQ_UserPreferences_UserId_PreferenceKey] UNIQUE NONCLUSTERED 
(
	[UserId] ASC,
	[PreferenceKey] ASC
)WITH (PAD_INDEX = OFF, STATISTICS_NORECOMPUTE = OFF, IGNORE_DUP_KEY = OFF, ALLOW_ROW_LOCKS = ON, ALLOW_PAGE_LOCKS = ON, OPTIMIZE_FOR_SEQUENTIAL_KEY = OFF) ON [PRIMARY]
) ON [PRIMARY]
GO
/****** Object:  Table [Customer].[Users]    Script Date: 15-02-2026 20:06:59 ******/
SET ANSI_NULLS ON
GO
SET QUOTED_IDENTIFIER ON
GO
CREATE TABLE [Customer].[Users](
	[UserId] [uniqueidentifier] NOT NULL,
	[CognitoUserId] [nvarchar](100) NOT NULL,
	[Phone] [nvarchar](20) NOT NULL,
	[Email] [nvarchar](100) NULL,
	[Status] [nvarchar](20) NULL,
	[CreatedDate] [datetime2](7) NULL,
	[ModifiedDate] [datetime2](7) NULL,
	[RowStamp] [datetime2](7) NULL,
	[AuditVersion] [timestamp] NOT NULL,
 CONSTRAINT [PK_Users] PRIMARY KEY CLUSTERED 
(
	[UserId] ASC
)WITH (PAD_INDEX = OFF, STATISTICS_NORECOMPUTE = OFF, IGNORE_DUP_KEY = OFF, ALLOW_ROW_LOCKS = ON, ALLOW_PAGE_LOCKS = ON, OPTIMIZE_FOR_SEQUENTIAL_KEY = ON) ON [PRIMARY]
) ON [PRIMARY]
GO
/****** Object:  Table [dbo].[Audit.EntityType]    Script Date: 15-02-2026 20:06:59 ******/
SET ANSI_NULLS ON
GO
SET QUOTED_IDENTIFIER ON
GO
CREATE TABLE [dbo].[Audit.EntityType](
	[EntityTypeId] [uniqueidentifier] NULL,
	[EntityTypeName] [nvarchar](50) NULL,
	[CategoryId] [uniqueidentifier] NULL,
	[CreatedDate] [datetime] NULL,
	[ModifiedDate] [datetime] NULL,
	[RowStamp] [datetime] NULL,
	[AuditVersion] [datetime] NULL
) ON [PRIMARY]
GO
/****** Object:  Table [dbo].[sample]    Script Date: 15-02-2026 20:06:59 ******/
SET ANSI_NULLS ON
GO
SET QUOTED_IDENTIFIER ON
GO
CREATE TABLE [dbo].[sample](
	[id] [int] NULL
) ON [PRIMARY]
GO
/****** Object:  Table [Partner].[Entity]    Script Date: 15-02-2026 20:06:59 ******/
SET ANSI_NULLS ON
GO
SET QUOTED_IDENTIFIER ON
GO
CREATE TABLE [Partner].[Entity](
	[EntityId] [uniqueidentifier] NOT NULL,
	[EntityName] [nvarchar](150) NOT NULL,
	[Country] [nvarchar](50) NULL,
	[State] [nvarchar](50) NULL,
	[City] [nvarchar](50) NULL,
	[RiskLevel] [nvarchar](20) NULL,
	[IsBlacklisted] [bit] NULL,
	[CreatedDate] [datetime2](7) NULL,
	[ModifiedDate] [datetime2](7) NULL,
	[RowStamp] [datetime2](7) NULL,
	[AuditVersion] [timestamp] NOT NULL,
 CONSTRAINT [PK_Entity] PRIMARY KEY CLUSTERED 
(
	[EntityId] ASC
)WITH (PAD_INDEX = OFF, STATISTICS_NORECOMPUTE = OFF, IGNORE_DUP_KEY = OFF, ALLOW_ROW_LOCKS = ON, ALLOW_PAGE_LOCKS = ON, OPTIMIZE_FOR_SEQUENTIAL_KEY = ON) ON [PRIMARY]
) ON [PRIMARY]
GO
/****** Object:  Table [Partner].[PartnerProduct]    Script Date: 15-02-2026 20:06:59 ******/
SET ANSI_NULLS ON
GO
SET QUOTED_IDENTIFIER ON
GO
CREATE TABLE [Partner].[PartnerProduct](
	[PartnerProductId] [uniqueidentifier] NOT NULL,
	[PartnerId] [uniqueidentifier] NOT NULL,
	[ProductId] [uniqueidentifier] NOT NULL,
	[ProductPricing] [decimal](12, 2) NULL,
	[RiskLevel] [nvarchar](20) NULL,
	[IsAvailable] [bit] NULL,
	[IsProductServiceable] [bit] NULL,
	[CreatedDate] [datetime2](7) NULL,
	[ModifiedDate] [datetime2](7) NULL,
	[RowStamp] [datetime2](7) NULL,
	[AuditVersion] [timestamp] NOT NULL,
	[SurgeCharge] [decimal](12, 2) NULL,
	[Tax] [decimal](12, 2) NULL,
 CONSTRAINT [PK_PartnerProduct] PRIMARY KEY CLUSTERED 
(
	[PartnerProductId] ASC
)WITH (PAD_INDEX = OFF, STATISTICS_NORECOMPUTE = OFF, IGNORE_DUP_KEY = OFF, ALLOW_ROW_LOCKS = ON, ALLOW_PAGE_LOCKS = ON, OPTIMIZE_FOR_SEQUENTIAL_KEY = ON) ON [PRIMARY]
) ON [PRIMARY]
GO
/****** Object:  Table [Partner].[Partners]    Script Date: 15-02-2026 20:06:59 ******/
SET ANSI_NULLS ON
GO
SET QUOTED_IDENTIFIER ON
GO
CREATE TABLE [Partner].[Partners](
	[PartnerId] [uniqueidentifier] NOT NULL,
	[EntityId] [uniqueidentifier] NOT NULL,
	[CategoryId] [uniqueidentifier] NULL,
	[SubCategoryId] [uniqueidentifier] NULL,
	[CongnitoId] [varchar](100) NULL,
	[CreatedDate] [datetime2](7) NULL,
	[ModifiedDate] [datetime2](7) NULL,
	[RowStamp] [datetime2](7) NULL,
	[AuditVersion] [timestamp] NOT NULL,
 CONSTRAINT [PK_Partners] PRIMARY KEY CLUSTERED 
(
	[PartnerId] ASC
)WITH (PAD_INDEX = OFF, STATISTICS_NORECOMPUTE = OFF, IGNORE_DUP_KEY = OFF, ALLOW_ROW_LOCKS = ON, ALLOW_PAGE_LOCKS = ON, OPTIMIZE_FOR_SEQUENTIAL_KEY = OFF) ON [PRIMARY]
) ON [PRIMARY]
GO
/****** Object:  Table [Vendor].[Entity]    Script Date: 15-02-2026 20:06:59 ******/
SET ANSI_NULLS ON
GO
SET QUOTED_IDENTIFIER ON
GO
CREATE TABLE [Vendor].[Entity](
	[EntityId] [uniqueidentifier] NOT NULL,
	[EntityName] [nvarchar](150) NOT NULL,
	[Country] [nvarchar](50) NULL,
	[State] [nvarchar](50) NULL,
	[City] [nvarchar](50) NULL,
	[Address] [nvarchar](500) NULL,
	[Latitude] [decimal](20, 16) NULL,
	[Longitude] [decimal](20, 16) NULL,
	[Location] [geography] NULL,
	[RiskLevel] [nvarchar](20) NULL,
	[IsBlacklisted] [bit] NULL,
	[CreatedDate] [datetime2](7) NULL,
	[ModifiedDate] [datetime2](7) NULL,
	[RowStamp] [datetime2](7) NULL,
	[AuditVersion] [timestamp] NOT NULL,
 CONSTRAINT [PK_Entity] PRIMARY KEY CLUSTERED 
(
	[EntityId] ASC
)WITH (PAD_INDEX = OFF, STATISTICS_NORECOMPUTE = OFF, IGNORE_DUP_KEY = OFF, ALLOW_ROW_LOCKS = ON, ALLOW_PAGE_LOCKS = ON, OPTIMIZE_FOR_SEQUENTIAL_KEY = OFF) ON [PRIMARY]
) ON [PRIMARY] TEXTIMAGE_ON [PRIMARY]
GO
/****** Object:  Table [Vendor].[EntityVendorDetails]    Script Date: 15-02-2026 20:06:59 ******/
SET ANSI_NULLS ON
GO
SET QUOTED_IDENTIFIER ON
GO
CREATE TABLE [Vendor].[EntityVendorDetails](
	[EntityVendorId] [uniqueidentifier] NOT NULL,
	[EntityId] [uniqueidentifier] NOT NULL,
	[TaxId] [nvarchar](150) NULL,
	[IdentifierID] [nvarchar](150) NULL,
	[IdentifierType] [nvarchar](150) NULL,
	[IsKycVerified] [bit] NULL,
	[CreatedDate] [datetime2](7) NULL,
	[ModifiedDate] [datetime2](7) NULL,
	[RowStamp] [datetime2](7) NULL,
	[AuditVersion] [timestamp] NOT NULL,
 CONSTRAINT [PK_EntityVendorDetails] PRIMARY KEY CLUSTERED 
(
	[EntityVendorId] ASC
)WITH (PAD_INDEX = OFF, STATISTICS_NORECOMPUTE = OFF, IGNORE_DUP_KEY = OFF, ALLOW_ROW_LOCKS = ON, ALLOW_PAGE_LOCKS = ON, OPTIMIZE_FOR_SEQUENTIAL_KEY = OFF) ON [PRIMARY]
) ON [PRIMARY]
GO
/****** Object:  Table [Vendor].[VendorProduct]    Script Date: 15-02-2026 20:06:59 ******/
SET ANSI_NULLS ON
GO
SET QUOTED_IDENTIFIER ON
GO
CREATE TABLE [Vendor].[VendorProduct](
	[VendorProductId] [uniqueidentifier] NOT NULL,
	[VendorId] [uniqueidentifier] NOT NULL,
	[ProductId] [uniqueidentifier] NOT NULL,
	[ProductPricing] [decimal](12, 2) NULL,
	[RiskLevel] [nvarchar](20) NULL,
	[IsAvailable] [bit] NULL,
	[IsProductServiceable] [bit] NULL,
	[CreatedDate] [datetime2](7) NULL,
	[ModifiedDate] [datetime2](7) NULL,
	[RowStamp] [datetime2](7) NULL,
	[AuditVersion] [timestamp] NOT NULL,
	[SurgeCharge] [decimal](12, 2) NULL,
	[Tax] [decimal](12, 2) NULL,
 CONSTRAINT [PK_VendorProduct] PRIMARY KEY CLUSTERED 
(
	[VendorProductId] ASC
)WITH (PAD_INDEX = OFF, STATISTICS_NORECOMPUTE = OFF, IGNORE_DUP_KEY = OFF, ALLOW_ROW_LOCKS = ON, ALLOW_PAGE_LOCKS = ON, OPTIMIZE_FOR_SEQUENTIAL_KEY = ON) ON [PRIMARY]
) ON [PRIMARY]
GO
/****** Object:  Table [Vendor].[VendorProductSubscription]    Script Date: 15-02-2026 20:06:59 ******/
SET ANSI_NULLS ON
GO
SET QUOTED_IDENTIFIER ON
GO
CREATE TABLE [Vendor].[VendorProductSubscription](
	[VendorProductSubId] [uniqueidentifier] NOT NULL,
	[UserId] [uniqueidentifier] NOT NULL,
	[VendorProductId] [uniqueidentifier] NOT NULL,
	[ProductPricing] [decimal](12, 2) NULL,
	[Frequency] [nvarchar](100) NULL,
	[DeliveryDate] [datetime] NULL,
	[RiskLevel] [nvarchar](20) NULL,
	[IsSubscribed] [bit] NULL,
	[CreatedDate] [datetime2](7) NULL,
	[ModifiedDate] [datetime2](7) NULL,
	[RowStamp] [datetime2](7) NULL,
	[AuditVersion] [timestamp] NOT NULL,
 CONSTRAINT [PK_VendorProductSubscription] PRIMARY KEY CLUSTERED 
(
	[VendorProductSubId] ASC
)WITH (PAD_INDEX = OFF, STATISTICS_NORECOMPUTE = OFF, IGNORE_DUP_KEY = OFF, ALLOW_ROW_LOCKS = ON, ALLOW_PAGE_LOCKS = ON, OPTIMIZE_FOR_SEQUENTIAL_KEY = ON) ON [PRIMARY]
) ON [PRIMARY]
GO
/****** Object:  Table [Vendor].[Vendors]    Script Date: 15-02-2026 20:06:59 ******/
SET ANSI_NULLS ON
GO
SET QUOTED_IDENTIFIER ON
GO
CREATE TABLE [Vendor].[Vendors](
	[VendorId] [uniqueidentifier] NOT NULL,
	[EntityId] [uniqueidentifier] NOT NULL,
	[PrimaryContactName] [nvarchar](100) NULL,
	[Phone] [nvarchar](20) NULL,
	[Email] [nvarchar](100) NULL,
	[CategoryId] [uniqueidentifier] NULL,
	[SubCategoryId] [uniqueidentifier] NULL,
	[OnboardingStatus] [nvarchar](30) NULL,
	[CreatedDate] [datetime2](7) NULL,
	[ModifiedDate] [datetime2](7) NULL,
	[RowStamp] [datetime2](7) NULL,
	[AuditVersion] [timestamp] NOT NULL,
	[WorkingDays] [varchar](200) NULL,
	[WorkingHours] [varchar](20) NULL,
	[ServiceType] [nvarchar](1500) NOT NULL,
	[ServiceStatusProvision] [nvarchar](800) NULL,
	[IsAvailable] [bit] NULL,
	[CongnitoId] [varchar](100) NULL,
 CONSTRAINT [PK_Vendors] PRIMARY KEY CLUSTERED 
(
	[VendorId] ASC
)WITH (PAD_INDEX = OFF, STATISTICS_NORECOMPUTE = OFF, IGNORE_DUP_KEY = OFF, ALLOW_ROW_LOCKS = ON, ALLOW_PAGE_LOCKS = ON, OPTIMIZE_FOR_SEQUENTIAL_KEY = OFF) ON [PRIMARY]
) ON [PRIMARY]
GO
/****** Object:  Index [IX_CategoryEntityType_CategoryId]    Script Date: 15-02-2026 20:06:59 ******/
CREATE NONCLUSTERED INDEX [IX_CategoryEntityType_CategoryId] ON [Audit].[CategoryEntityType]
(
	[CategoryId] ASC
)WITH (PAD_INDEX = OFF, STATISTICS_NORECOMPUTE = OFF, SORT_IN_TEMPDB = OFF, DROP_EXISTING = OFF, ONLINE = OFF, ALLOW_ROW_LOCKS = ON, ALLOW_PAGE_LOCKS = ON, OPTIMIZE_FOR_SEQUENTIAL_KEY = OFF) ON [PRIMARY]
GO
/****** Object:  Index [IX_CategoryEntityType_EntityTypeId]    Script Date: 15-02-2026 20:06:59 ******/
CREATE NONCLUSTERED INDEX [IX_CategoryEntityType_EntityTypeId] ON [Audit].[CategoryEntityType]
(
	[EntityTypeId] ASC
)WITH (PAD_INDEX = OFF, STATISTICS_NORECOMPUTE = OFF, SORT_IN_TEMPDB = OFF, DROP_EXISTING = OFF, ONLINE = OFF, ALLOW_ROW_LOCKS = ON, ALLOW_PAGE_LOCKS = ON, OPTIMIZE_FOR_SEQUENTIAL_KEY = OFF) ON [PRIMARY]
GO
/****** Object:  Index [IX_ChatIssues_ChatRoomId]    Script Date: 15-02-2026 20:06:59 ******/
CREATE NONCLUSTERED INDEX [IX_ChatIssues_ChatRoomId] ON [Chat].[ChatIssues]
(
	[ChatRoomId] ASC
)WITH (PAD_INDEX = OFF, STATISTICS_NORECOMPUTE = OFF, SORT_IN_TEMPDB = OFF, DROP_EXISTING = OFF, ONLINE = OFF, ALLOW_ROW_LOCKS = ON, ALLOW_PAGE_LOCKS = ON, OPTIMIZE_FOR_SEQUENTIAL_KEY = OFF) ON [PRIMARY]
GO
SET ANSI_PADDING ON
GO
/****** Object:  Index [IX_ChatIssues_ChatRoomId_Status]    Script Date: 15-02-2026 20:06:59 ******/
CREATE NONCLUSTERED INDEX [IX_ChatIssues_ChatRoomId_Status] ON [Chat].[ChatIssues]
(
	[ChatRoomId] ASC,
	[Status] ASC
)
WHERE ([Status] IN ('open', 'resolution_proposed'))
WITH (PAD_INDEX = OFF, STATISTICS_NORECOMPUTE = OFF, SORT_IN_TEMPDB = OFF, DROP_EXISTING = OFF, ONLINE = OFF, ALLOW_ROW_LOCKS = ON, ALLOW_PAGE_LOCKS = ON, OPTIMIZE_FOR_SEQUENTIAL_KEY = OFF) ON [PRIMARY]
GO
SET ANSI_PADDING ON
GO
/****** Object:  Index [IX_ChatIssues_RaisedByUserId]    Script Date: 15-02-2026 20:06:59 ******/
CREATE NONCLUSTERED INDEX [IX_ChatIssues_RaisedByUserId] ON [Chat].[ChatIssues]
(
	[RaisedByUserId] ASC
)WITH (PAD_INDEX = OFF, STATISTICS_NORECOMPUTE = OFF, SORT_IN_TEMPDB = OFF, DROP_EXISTING = OFF, ONLINE = OFF, ALLOW_ROW_LOCKS = ON, ALLOW_PAGE_LOCKS = ON, OPTIMIZE_FOR_SEQUENTIAL_KEY = OFF) ON [PRIMARY]
GO
/****** Object:  Index [IX_ChatMessages_Room_Created]    Script Date: 15-02-2026 20:06:59 ******/
CREATE NONCLUSTERED INDEX [IX_ChatMessages_Room_Created] ON [Chat].[ChatMessages]
(
	[ChatRoomId] ASC,
	[CreatedAt] DESC
)WITH (PAD_INDEX = OFF, STATISTICS_NORECOMPUTE = OFF, SORT_IN_TEMPDB = OFF, DROP_EXISTING = OFF, ONLINE = OFF, ALLOW_ROW_LOCKS = ON, ALLOW_PAGE_LOCKS = ON, OPTIMIZE_FOR_SEQUENTIAL_KEY = OFF) ON [PRIMARY]
GO
SET ANSI_PADDING ON
GO
/****** Object:  Index [IX_ExploreContent_ContentType_Active]    Script Date: 15-02-2026 20:06:59 ******/
CREATE NONCLUSTERED INDEX [IX_ExploreContent_ContentType_Active] ON [Customer].[ExploreContent]
(
	[ContentType] ASC,
	[IsActive] ASC,
	[ApprovalStatus] ASC
)
INCLUDE([Title],[DisplayOrder],[ValidFrom],[ValidUntil]) WITH (PAD_INDEX = OFF, STATISTICS_NORECOMPUTE = OFF, SORT_IN_TEMPDB = OFF, DROP_EXISTING = OFF, ONLINE = OFF, ALLOW_ROW_LOCKS = ON, ALLOW_PAGE_LOCKS = ON, OPTIMIZE_FOR_SEQUENTIAL_KEY = OFF) ON [PRIMARY]
GO
SET ANSI_PADDING ON
GO
/****** Object:  Index [IX_ExploreContent_Mood_Active]    Script Date: 15-02-2026 20:06:59 ******/
CREATE NONCLUSTERED INDEX [IX_ExploreContent_Mood_Active] ON [Customer].[ExploreContent]
(
	[MoodId] ASC,
	[IsActive] ASC,
	[ApprovalStatus] ASC
)
INCLUDE([Title],[DisplayOrder]) WITH (PAD_INDEX = OFF, STATISTICS_NORECOMPUTE = OFF, SORT_IN_TEMPDB = OFF, DROP_EXISTING = OFF, ONLINE = OFF, ALLOW_ROW_LOCKS = ON, ALLOW_PAGE_LOCKS = ON, OPTIMIZE_FOR_SEQUENTIAL_KEY = OFF) ON [PRIMARY]
GO
SET ANSI_PADDING ON
GO
/****** Object:  Index [IX_ExploreContent_Need_Active]    Script Date: 15-02-2026 20:06:59 ******/
CREATE NONCLUSTERED INDEX [IX_ExploreContent_Need_Active] ON [Customer].[ExploreContent]
(
	[NeedId] ASC,
	[IsActive] ASC,
	[ApprovalStatus] ASC
)
INCLUDE([Title],[DisplayOrder]) WITH (PAD_INDEX = OFF, STATISTICS_NORECOMPUTE = OFF, SORT_IN_TEMPDB = OFF, DROP_EXISTING = OFF, ONLINE = OFF, ALLOW_ROW_LOCKS = ON, ALLOW_PAGE_LOCKS = ON, OPTIMIZE_FOR_SEQUENTIAL_KEY = OFF) ON [PRIMARY]
GO
SET ANSI_PADDING ON
GO
/****** Object:  Index [IX_ExploreContent_Vendor]    Script Date: 15-02-2026 20:06:59 ******/
CREATE NONCLUSTERED INDEX [IX_ExploreContent_Vendor] ON [Customer].[ExploreContent]
(
	[VendorId] ASC,
	[ApprovalStatus] ASC
)
INCLUDE([Title],[IsActive]) WITH (PAD_INDEX = OFF, STATISTICS_NORECOMPUTE = OFF, SORT_IN_TEMPDB = OFF, DROP_EXISTING = OFF, ONLINE = OFF, ALLOW_ROW_LOCKS = ON, ALLOW_PAGE_LOCKS = ON, OPTIMIZE_FOR_SEQUENTIAL_KEY = OFF) ON [PRIMARY]
GO
/****** Object:  Index [IX_UserAddress_UserId_IsDefault]    Script Date: 15-02-2026 20:06:59 ******/
CREATE NONCLUSTERED INDEX [IX_UserAddress_UserId_IsDefault] ON [Customer].[UserAddress]
(
	[UserId] ASC,
	[IsDefault] ASC,
	[IsActive] ASC
)
INCLUDE([Address],[AddressType],[City],[State]) WITH (PAD_INDEX = OFF, STATISTICS_NORECOMPUTE = OFF, SORT_IN_TEMPDB = OFF, DROP_EXISTING = OFF, ONLINE = OFF, ALLOW_ROW_LOCKS = ON, ALLOW_PAGE_LOCKS = ON, OPTIMIZE_FOR_SEQUENTIAL_KEY = OFF) ON [PRIMARY]
GO
/****** Object:  Index [IX_UserExploreInteractions_UserId_Date]    Script Date: 15-02-2026 20:06:59 ******/
CREATE NONCLUSTERED INDEX [IX_UserExploreInteractions_UserId_Date] ON [Customer].[UserExploreInteractions]
(
	[UserId] ASC,
	[InteractionDate] DESC
)
INCLUDE([ContentId],[InteractionType]) WITH (PAD_INDEX = OFF, STATISTICS_NORECOMPUTE = OFF, SORT_IN_TEMPDB = OFF, DROP_EXISTING = OFF, ONLINE = OFF, ALLOW_ROW_LOCKS = ON, ALLOW_PAGE_LOCKS = ON, OPTIMIZE_FOR_SEQUENTIAL_KEY = OFF) ON [PRIMARY]
GO
SET ANSI_PADDING ON
GO
/****** Object:  Index [IX_UserPreferences_UserId_Type_Active]    Script Date: 15-02-2026 20:06:59 ******/
CREATE NONCLUSTERED INDEX [IX_UserPreferences_UserId_Type_Active] ON [Customer].[UserPreferences]
(
	[UserId] ASC,
	[PreferenceType] ASC,
	[IsActive] ASC
)
INCLUDE([PreferenceKey],[PreferenceValue],[Priority]) WITH (PAD_INDEX = OFF, STATISTICS_NORECOMPUTE = OFF, SORT_IN_TEMPDB = OFF, DROP_EXISTING = OFF, ONLINE = OFF, ALLOW_ROW_LOCKS = ON, ALLOW_PAGE_LOCKS = ON, OPTIMIZE_FOR_SEQUENTIAL_KEY = OFF) ON [PRIMARY]
GO
ALTER TABLE [Audit].[AdminUsers] ADD  DEFAULT (newid()) FOR [AdminUserId]
GO
ALTER TABLE [Audit].[AdminUsers] ADD  DEFAULT (sysdatetime()) FOR [CreatedDate]
GO
ALTER TABLE [Audit].[AdminUsers] ADD  DEFAULT (sysdatetime()) FOR [RowStamp]
GO
ALTER TABLE [Audit].[AuditLogs] ADD  DEFAULT (newid()) FOR [LogId]
GO
ALTER TABLE [Audit].[AuditLogs] ADD  DEFAULT (sysdatetime()) FOR [CreatedDate]
GO
ALTER TABLE [Audit].[AuditLogs] ADD  DEFAULT (sysdatetime()) FOR [RowStamp]
GO
ALTER TABLE [Audit].[BuddyScore] ADD  CONSTRAINT [DF__BuddyScor__Behav__2B0A656D]  DEFAULT ((0)) FOR [BehavioralIntegrity]
GO
ALTER TABLE [Audit].[BuddyScore] ADD  CONSTRAINT [DF__BuddyScor__Usage__2BFE89A6]  DEFAULT ((0)) FOR [UsageConsistency]
GO
ALTER TABLE [Audit].[BuddyScore] ADD  CONSTRAINT [DF__BuddyScor__Docum__2CF2ADDF]  DEFAULT ((0)) FOR [DocumentConfidence]
GO
ALTER TABLE [Audit].[BuddyScore] ADD  CONSTRAINT [DF__BuddyScor__Deliv__2DE6D218]  DEFAULT ((0)) FOR [DeliveryReliability]
GO
ALTER TABLE [Audit].[BuddyScore] ADD  CONSTRAINT [DF__BuddyScor__Years__2EDAF651]  DEFAULT ((0)) FOR [YearsYield]
GO
ALTER TABLE [Audit].[BuddyScore] ADD  CONSTRAINT [DF__BuddyScor__Creat__2FCF1A8A]  DEFAULT (sysdatetime()) FOR [CreatedDate]
GO
ALTER TABLE [Audit].[BuddyScore] ADD  CONSTRAINT [DF__BuddyScor__RowSt__30C33EC3]  DEFAULT (sysdatetime()) FOR [RowStamp]
GO
ALTER TABLE [Audit].[Category] ADD  DEFAULT (newid()) FOR [CategoryId]
GO
ALTER TABLE [Audit].[Category] ADD  DEFAULT ((0)) FOR [IsBlocked]
GO
ALTER TABLE [Audit].[Category] ADD  DEFAULT (sysdatetime()) FOR [CreatedDate]
GO
ALTER TABLE [Audit].[Category] ADD  DEFAULT (sysdatetime()) FOR [RowStamp]
GO
ALTER TABLE [Audit].[CategoryEntityType] ADD  DEFAULT (newid()) FOR [CategoryEntityTypeId]
GO
ALTER TABLE [Audit].[CategoryEntityType] ADD  DEFAULT (sysdatetime()) FOR [CreatedDate]
GO
ALTER TABLE [Audit].[CategoryEntityType] ADD  DEFAULT (sysdatetime()) FOR [RowStamp]
GO
ALTER TABLE [Audit].[PartnerComplianceDocuments] ADD  DEFAULT (newid()) FOR [DocumentId]
GO
ALTER TABLE [Audit].[PartnerComplianceDocuments] ADD  DEFAULT (sysdatetime()) FOR [CreatedDate]
GO
ALTER TABLE [Audit].[PartnerComplianceDocuments] ADD  DEFAULT (sysdatetime()) FOR [RowStamp]
GO
ALTER TABLE [Audit].[PartnerPayments] ADD  DEFAULT (newid()) FOR [PartnerPaymentId]
GO
ALTER TABLE [Audit].[PartnerPayments] ADD  DEFAULT (sysdatetime()) FOR [CreatedDate]
GO
ALTER TABLE [Audit].[PartnerPayments] ADD  DEFAULT (sysdatetime()) FOR [RowStamp]
GO
ALTER TABLE [Audit].[PartnerSubscriptions] ADD  DEFAULT (newid()) FOR [PartnerSubscriptionId]
GO
ALTER TABLE [Audit].[PartnerSubscriptions] ADD  DEFAULT (sysdatetime()) FOR [CreatedDate]
GO
ALTER TABLE [Audit].[PartnerSubscriptions] ADD  DEFAULT (sysdatetime()) FOR [RowStamp]
GO
ALTER TABLE [Audit].[Product] ADD  DEFAULT (newid()) FOR [ProductId]
GO
ALTER TABLE [Audit].[Product] ADD  DEFAULT ((0)) FOR [IsBlocked]
GO
ALTER TABLE [Audit].[Product] ADD  DEFAULT (sysdatetime()) FOR [CreatedDate]
GO
ALTER TABLE [Audit].[Product] ADD  DEFAULT (sysdatetime()) FOR [RowStamp]
GO
ALTER TABLE [Audit].[SubCategory] ADD  DEFAULT (newid()) FOR [SubCategoryId]
GO
ALTER TABLE [Audit].[SubCategory] ADD  DEFAULT ((0)) FOR [IsBlocked]
GO
ALTER TABLE [Audit].[SubCategory] ADD  DEFAULT (sysdatetime()) FOR [CreatedDate]
GO
ALTER TABLE [Audit].[SubCategory] ADD  DEFAULT (sysdatetime()) FOR [RowStamp]
GO
ALTER TABLE [Audit].[UserRating] ADD  CONSTRAINT [DF__UserRatin__UserR__5F7E2DAC]  DEFAULT (newid()) FOR [UserRatingId]
GO
ALTER TABLE [Audit].[UserRating] ADD  CONSTRAINT [DF__UserRatin__Creat__607251E5]  DEFAULT (sysdatetime()) FOR [CreatedDate]
GO
ALTER TABLE [Audit].[UserRating] ADD  CONSTRAINT [DF__UserRatin__RowSt__6166761E]  DEFAULT (sysdatetime()) FOR [RowStamp]
GO
ALTER TABLE [Audit].[VendorApprovalDecisions] ADD  DEFAULT (newid()) FOR [DecisionId]
GO
ALTER TABLE [Audit].[VendorApprovalDecisions] ADD  DEFAULT (sysdatetime()) FOR [CreatedDate]
GO
ALTER TABLE [Audit].[VendorApprovalDecisions] ADD  DEFAULT (sysdatetime()) FOR [RowStamp]
GO
ALTER TABLE [Audit].[VendorComplianceDocuments] ADD  CONSTRAINT [DF__VendorCom__Docum__18EBB532]  DEFAULT (newid()) FOR [DocumentId]
GO
ALTER TABLE [Audit].[VendorComplianceDocuments] ADD  CONSTRAINT [DF__VendorCom__Creat__1AD3FDA4]  DEFAULT (sysdatetime()) FOR [CreatedDate]
GO
ALTER TABLE [Audit].[VendorComplianceDocuments] ADD  CONSTRAINT [DF__VendorCom__RowSt__1BC821DD]  DEFAULT (sysdatetime()) FOR [RowStamp]
GO
ALTER TABLE [Audit].[VendorPayments] ADD  CONSTRAINT [DF__VendorPay__Vendo__4A8310C6]  DEFAULT (newid()) FOR [VendorPaymentId]
GO
ALTER TABLE [Audit].[VendorPayments] ADD  CONSTRAINT [DF__VendorPay__Creat__4C6B5938]  DEFAULT (sysdatetime()) FOR [CreatedDate]
GO
ALTER TABLE [Audit].[VendorPayments] ADD  CONSTRAINT [DF__VendorPay__RowSt__4D5F7D71]  DEFAULT (sysdatetime()) FOR [RowStamp]
GO
ALTER TABLE [Audit].[VendorSubscriptions] ADD  CONSTRAINT [DF__VendorSub__Vendo__3C34F16F]  DEFAULT (newid()) FOR [VendorSubscriptionId]
GO
ALTER TABLE [Audit].[VendorSubscriptions] ADD  CONSTRAINT [DF__VendorSub__Creat__3F115E1A]  DEFAULT (sysdatetime()) FOR [CreatedDate]
GO
ALTER TABLE [Audit].[VendorSubscriptions] ADD  CONSTRAINT [DF__VendorSub__RowSt__40058253]  DEFAULT (sysdatetime()) FOR [RowStamp]
GO
ALTER TABLE [Chat].[ChatIssues] ADD  DEFAULT (newid()) FOR [ChatIssueId]
GO
ALTER TABLE [Chat].[ChatIssues] ADD  DEFAULT ('open') FOR [Status]
GO
ALTER TABLE [Chat].[ChatIssues] ADD  DEFAULT (sysutcdatetime()) FOR [CreatedAt]
GO
ALTER TABLE [Chat].[ChatMessages] ADD  DEFAULT (newid()) FOR [ChatMessageId]
GO
ALTER TABLE [Chat].[ChatMessages] ADD  DEFAULT ('text') FOR [MessageType]
GO
ALTER TABLE [Chat].[ChatMessages] ADD  DEFAULT (sysutcdatetime()) FOR [CreatedAt]
GO
ALTER TABLE [Chat].[ChatMessages] ADD  DEFAULT ((0)) FOR [IsDeleted]
GO
ALTER TABLE [Chat].[ChatParticipants] ADD  DEFAULT (newid()) FOR [ChatParticipantId]
GO
ALTER TABLE [Chat].[ChatParticipants] ADD  DEFAULT (sysutcdatetime()) FOR [JoinedAt]
GO
ALTER TABLE [Chat].[ChatReadReceipts] ADD  DEFAULT (newid()) FOR [ChatReadReceiptId]
GO
ALTER TABLE [Chat].[ChatReadReceipts] ADD  DEFAULT (sysutcdatetime()) FOR [ReadAt]
GO
ALTER TABLE [Chat].[ChatRooms] ADD  DEFAULT (newid()) FOR [ChatRoomId]
GO
ALTER TABLE [Chat].[ChatRooms] ADD  DEFAULT (sysutcdatetime()) FOR [CreatedAt]
GO
ALTER TABLE [Chat].[ChatRooms] ADD  DEFAULT (sysutcdatetime()) FOR [UpdatedAt]
GO
ALTER TABLE [Customer].[DashboardContent] ADD  CONSTRAINT [DF__DashboardContent__ContentId]  DEFAULT (newid()) FOR [ContentId]
GO
ALTER TABLE [Customer].[DashboardContent] ADD  CONSTRAINT [DF__DashboardContent__Priority]  DEFAULT ((100)) FOR [Priority]
GO
ALTER TABLE [Customer].[DashboardContent] ADD  CONSTRAINT [DF__DashboardContent__IsActive]  DEFAULT ((1)) FOR [IsActive]
GO
ALTER TABLE [Customer].[DashboardContent] ADD  CONSTRAINT [DF__DashboardContent__CreatedDate]  DEFAULT (sysdatetime()) FOR [CreatedDate]
GO
ALTER TABLE [Customer].[DashboardContent] ADD  CONSTRAINT [DF__DashboardContent__RowStamp]  DEFAULT (sysdatetime()) FOR [RowStamp]
GO
ALTER TABLE [Customer].[ExploreContent] ADD  CONSTRAINT [DF__ExploreContent__ContentId]  DEFAULT (newid()) FOR [ContentId]
GO
ALTER TABLE [Customer].[ExploreContent] ADD  CONSTRAINT [DF__ExploreContent__Currency]  DEFAULT ('INR') FOR [Currency]
GO
ALTER TABLE [Customer].[ExploreContent] ADD  CONSTRAINT [DF__ExploreContent__DisplayOrder]  DEFAULT ((100)) FOR [DisplayOrder]
GO
ALTER TABLE [Customer].[ExploreContent] ADD  CONSTRAINT [DF__ExploreContent__IsActive]  DEFAULT ((1)) FOR [IsActive]
GO
ALTER TABLE [Customer].[ExploreContent] ADD  CONSTRAINT [DF__ExploreContent__IsFeatured]  DEFAULT ((0)) FOR [IsFeatured]
GO
ALTER TABLE [Customer].[ExploreContent] ADD  CONSTRAINT [DF__ExploreContent__ApprovalStatus]  DEFAULT ('PENDING') FOR [ApprovalStatus]
GO
ALTER TABLE [Customer].[ExploreContent] ADD  CONSTRAINT [DF__ExploreContent__ViewCount]  DEFAULT ((0)) FOR [ViewCount]
GO
ALTER TABLE [Customer].[ExploreContent] ADD  CONSTRAINT [DF__ExploreContent__ClickCount]  DEFAULT ((0)) FOR [ClickCount]
GO
ALTER TABLE [Customer].[ExploreContent] ADD  CONSTRAINT [DF__ExploreContent__CreatedDate]  DEFAULT (sysdatetime()) FOR [CreatedDate]
GO
ALTER TABLE [Customer].[ExploreContent] ADD  CONSTRAINT [DF__ExploreContent__RowStamp]  DEFAULT (sysdatetime()) FOR [RowStamp]
GO
ALTER TABLE [Customer].[ExploreMoods] ADD  CONSTRAINT [DF__ExploreMoods__MoodId]  DEFAULT (newid()) FOR [MoodId]
GO
ALTER TABLE [Customer].[ExploreMoods] ADD  CONSTRAINT [DF__ExploreMoods__IsActive]  DEFAULT ((1)) FOR [IsActive]
GO
ALTER TABLE [Customer].[ExploreMoods] ADD  CONSTRAINT [DF__ExploreMoods__CreatedDate]  DEFAULT (sysdatetime()) FOR [CreatedDate]
GO
ALTER TABLE [Customer].[ExploreMoods] ADD  CONSTRAINT [DF__ExploreMoods__RowStamp]  DEFAULT (sysdatetime()) FOR [RowStamp]
GO
ALTER TABLE [Customer].[ExploreNeeds] ADD  CONSTRAINT [DF__ExploreNeeds__NeedId]  DEFAULT (newid()) FOR [NeedId]
GO
ALTER TABLE [Customer].[ExploreNeeds] ADD  CONSTRAINT [DF__ExploreNeeds__IsActive]  DEFAULT ((1)) FOR [IsActive]
GO
ALTER TABLE [Customer].[ExploreNeeds] ADD  CONSTRAINT [DF__ExploreNeeds__CreatedDate]  DEFAULT (sysdatetime()) FOR [CreatedDate]
GO
ALTER TABLE [Customer].[ExploreNeeds] ADD  CONSTRAINT [DF__ExploreNeeds__RowStamp]  DEFAULT (sysdatetime()) FOR [RowStamp]
GO
ALTER TABLE [Customer].[Orders] ADD  CONSTRAINT [DF__Orders__OrderId__02FC7413]  DEFAULT (newid()) FOR [OrderId]
GO
ALTER TABLE [Customer].[Orders] ADD  CONSTRAINT [DF__Orders__IsBlocke__04E4BC85]  DEFAULT ((0)) FOR [IsBlocked]
GO
ALTER TABLE [Customer].[Orders] ADD  CONSTRAINT [DF__Orders__CreatedD__05D8E0BE]  DEFAULT (sysdatetime()) FOR [CreatedDate]
GO
ALTER TABLE [Customer].[Orders] ADD  CONSTRAINT [DF__Orders__RowStamp__06CD04F7]  DEFAULT (sysdatetime()) FOR [RowStamp]
GO
ALTER TABLE [Customer].[Payments] ADD  CONSTRAINT [DF__Payments__Paymen__7D439ABD]  DEFAULT (newid()) FOR [PaymentId]
GO
ALTER TABLE [Customer].[Payments] ADD  CONSTRAINT [DF__Payments__Create__7F2BE32F]  DEFAULT (sysdatetime()) FOR [CreatedDate]
GO
ALTER TABLE [Customer].[Payments] ADD  CONSTRAINT [DF__Payments__RowSta__00200768]  DEFAULT (sysdatetime()) FOR [RowStamp]
GO
ALTER TABLE [Customer].[UserAddress] ADD  CONSTRAINT [DF__UserAddress__AddressId]  DEFAULT (newid()) FOR [AddressId]
GO
ALTER TABLE [Customer].[UserAddress] ADD  CONSTRAINT [DF__UserAddress__IsDefault]  DEFAULT ((0)) FOR [IsDefault]
GO
ALTER TABLE [Customer].[UserAddress] ADD  CONSTRAINT [DF__UserAddress__IsActive]  DEFAULT ((1)) FOR [IsActive]
GO
ALTER TABLE [Customer].[UserAddress] ADD  CONSTRAINT [DF__UserAddress__CreatedDate]  DEFAULT (sysdatetime()) FOR [CreatedDate]
GO
ALTER TABLE [Customer].[UserAddress] ADD  CONSTRAINT [DF__UserAddress__RowStamp]  DEFAULT (sysdatetime()) FOR [RowStamp]
GO
ALTER TABLE [Customer].[UserExploreInteractions] ADD  CONSTRAINT [DF__UserExploreInteractions__InteractionId]  DEFAULT (newid()) FOR [InteractionId]
GO
ALTER TABLE [Customer].[UserExploreInteractions] ADD  CONSTRAINT [DF__UserExploreInteractions__InteractionDate]  DEFAULT (sysdatetime()) FOR [InteractionDate]
GO
ALTER TABLE [Customer].[UserExploreInteractions] ADD  CONSTRAINT [DF__UserExploreInteractions__CreatedDate]  DEFAULT (sysdatetime()) FOR [CreatedDate]
GO
ALTER TABLE [Customer].[UserPreferences] ADD  CONSTRAINT [DF__UserPreferences__PreferenceId]  DEFAULT (newid()) FOR [PreferenceId]
GO
ALTER TABLE [Customer].[UserPreferences] ADD  CONSTRAINT [DF__UserPreferences__Priority]  DEFAULT ((100)) FOR [Priority]
GO
ALTER TABLE [Customer].[UserPreferences] ADD  CONSTRAINT [DF__UserPreferences__IsActive]  DEFAULT ((1)) FOR [IsActive]
GO
ALTER TABLE [Customer].[UserPreferences] ADD  CONSTRAINT [DF__UserPreferences__CreatedDate]  DEFAULT (sysdatetime()) FOR [CreatedDate]
GO
ALTER TABLE [Customer].[UserPreferences] ADD  CONSTRAINT [DF__UserPreferences__RowStamp]  DEFAULT (sysdatetime()) FOR [RowStamp]
GO
ALTER TABLE [Customer].[Users] ADD  DEFAULT (newid()) FOR [UserId]
GO
ALTER TABLE [Customer].[Users] ADD  DEFAULT (sysdatetime()) FOR [CreatedDate]
GO
ALTER TABLE [Customer].[Users] ADD  DEFAULT (sysdatetime()) FOR [RowStamp]
GO
ALTER TABLE [Partner].[Entity] ADD  DEFAULT (newid()) FOR [EntityId]
GO
ALTER TABLE [Partner].[Entity] ADD  DEFAULT ((0)) FOR [IsBlacklisted]
GO
ALTER TABLE [Partner].[Entity] ADD  DEFAULT (sysdatetime()) FOR [CreatedDate]
GO
ALTER TABLE [Partner].[Entity] ADD  DEFAULT (sysdatetime()) FOR [RowStamp]
GO
ALTER TABLE [Partner].[PartnerProduct] ADD  DEFAULT (newid()) FOR [PartnerProductId]
GO
ALTER TABLE [Partner].[PartnerProduct] ADD  DEFAULT ((0)) FOR [IsAvailable]
GO
ALTER TABLE [Partner].[PartnerProduct] ADD  DEFAULT ((0)) FOR [IsProductServiceable]
GO
ALTER TABLE [Partner].[PartnerProduct] ADD  DEFAULT (sysdatetime()) FOR [CreatedDate]
GO
ALTER TABLE [Partner].[PartnerProduct] ADD  DEFAULT (sysdatetime()) FOR [RowStamp]
GO
ALTER TABLE [Partner].[Partners] ADD  CONSTRAINT [DF__Partners__Partne__5FB337D6]  DEFAULT (newid()) FOR [PartnerId]
GO
ALTER TABLE [Partner].[Partners] ADD  CONSTRAINT [DF__Partners__Create__60A75C0F]  DEFAULT (sysdatetime()) FOR [CreatedDate]
GO
ALTER TABLE [Partner].[Partners] ADD  CONSTRAINT [DF__Partners__RowSta__619B8048]  DEFAULT (sysdatetime()) FOR [RowStamp]
GO
ALTER TABLE [Vendor].[Entity] ADD  CONSTRAINT [DF__Entity__EntityId__46E78A0C]  DEFAULT (newid()) FOR [EntityId]
GO
ALTER TABLE [Vendor].[Entity] ADD  CONSTRAINT [DF__Entity__IsBlackl__48CFD27E]  DEFAULT ((0)) FOR [IsBlacklisted]
GO
ALTER TABLE [Vendor].[Entity] ADD  CONSTRAINT [DF__Entity__CreatedD__49C3F6B7]  DEFAULT (sysdatetime()) FOR [CreatedDate]
GO
ALTER TABLE [Vendor].[Entity] ADD  CONSTRAINT [DF__Entity__RowStamp__4AB81AF0]  DEFAULT (sysdatetime()) FOR [RowStamp]
GO
ALTER TABLE [Vendor].[EntityVendorDetails] ADD  CONSTRAINT [DF__EntityVen__Entit__4D94879B]  DEFAULT (newid()) FOR [EntityVendorId]
GO
ALTER TABLE [Vendor].[EntityVendorDetails] ADD  CONSTRAINT [DF__EntityVen__Creat__4E88ABD4]  DEFAULT (sysdatetime()) FOR [CreatedDate]
GO
ALTER TABLE [Vendor].[EntityVendorDetails] ADD  CONSTRAINT [DF__EntityVen__RowSt__4F7CD00D]  DEFAULT (sysdatetime()) FOR [RowStamp]
GO
ALTER TABLE [Vendor].[VendorProduct] ADD  DEFAULT (newid()) FOR [VendorProductId]
GO
ALTER TABLE [Vendor].[VendorProduct] ADD  DEFAULT ((0)) FOR [IsAvailable]
GO
ALTER TABLE [Vendor].[VendorProduct] ADD  DEFAULT ((0)) FOR [IsProductServiceable]
GO
ALTER TABLE [Vendor].[VendorProduct] ADD  DEFAULT (sysdatetime()) FOR [CreatedDate]
GO
ALTER TABLE [Vendor].[VendorProduct] ADD  DEFAULT (sysdatetime()) FOR [RowStamp]
GO
ALTER TABLE [Vendor].[VendorProductSubscription] ADD  DEFAULT (newid()) FOR [VendorProductSubId]
GO
ALTER TABLE [Vendor].[VendorProductSubscription] ADD  DEFAULT ((1)) FOR [IsSubscribed]
GO
ALTER TABLE [Vendor].[VendorProductSubscription] ADD  DEFAULT (sysdatetime()) FOR [CreatedDate]
GO
ALTER TABLE [Vendor].[VendorProductSubscription] ADD  DEFAULT (sysdatetime()) FOR [RowStamp]
GO
ALTER TABLE [Vendor].[Vendors] ADD  CONSTRAINT [DF__Vendors__VendorI__656C112C]  DEFAULT (newid()) FOR [VendorId]
GO
ALTER TABLE [Vendor].[Vendors] ADD  CONSTRAINT [DF__Vendors__Created__6754599E]  DEFAULT (sysdatetime()) FOR [CreatedDate]
GO
ALTER TABLE [Vendor].[Vendors] ADD  CONSTRAINT [DF__Vendors__RowStam__68487DD7]  DEFAULT (sysdatetime()) FOR [RowStamp]
GO
ALTER TABLE [Vendor].[Vendors] ADD  CONSTRAINT [DF__Vendors__IsAvail__671F4F74]  DEFAULT ((1)) FOR [IsAvailable]
GO
ALTER TABLE [Audit].[BuddyScore]  WITH CHECK ADD  CONSTRAINT [FK_BuddyScore_Vendor] FOREIGN KEY([VendorId])
REFERENCES [Vendor].[Vendors] ([VendorId])
GO
ALTER TABLE [Audit].[BuddyScore] CHECK CONSTRAINT [FK_BuddyScore_Vendor]
GO
ALTER TABLE [Audit].[CategoryEntityType]  WITH CHECK ADD  CONSTRAINT [FK_CategoryEntityType_Category] FOREIGN KEY([CategoryId])
REFERENCES [Audit].[Category] ([CategoryId])
GO
ALTER TABLE [Audit].[CategoryEntityType] CHECK CONSTRAINT [FK_CategoryEntityType_Category]
GO
ALTER TABLE [Audit].[CategoryEntityType]  WITH CHECK ADD  CONSTRAINT [FK_CategoryEntityType_EntityType] FOREIGN KEY([EntityTypeId])
REFERENCES [Audit].[EntityType] ([EntityTypeId])
GO
ALTER TABLE [Audit].[CategoryEntityType] CHECK CONSTRAINT [FK_CategoryEntityType_EntityType]
GO
ALTER TABLE [Audit].[PartnerComplianceDocuments]  WITH CHECK ADD  CONSTRAINT [FK_PartnerComplianceDocuments_Entity] FOREIGN KEY([EntityId])
REFERENCES [Partner].[Entity] ([EntityId])
GO
ALTER TABLE [Audit].[PartnerComplianceDocuments] CHECK CONSTRAINT [FK_PartnerComplianceDocuments_Entity]
GO
ALTER TABLE [Audit].[PartnerComplianceDocuments]  WITH CHECK ADD  CONSTRAINT [FK_PartnerComplianceDocuments_VerifiedBy] FOREIGN KEY([VerifiedBy])
REFERENCES [Audit].[AdminUsers] ([AdminUserId])
GO
ALTER TABLE [Audit].[PartnerComplianceDocuments] CHECK CONSTRAINT [FK_PartnerComplianceDocuments_VerifiedBy]
GO
ALTER TABLE [Audit].[PartnerPayments]  WITH CHECK ADD  CONSTRAINT [FK_Payments_Subscription] FOREIGN KEY([SubscriptionId])
REFERENCES [Audit].[PartnerSubscriptions] ([PartnerSubscriptionId])
GO
ALTER TABLE [Audit].[PartnerPayments] CHECK CONSTRAINT [FK_Payments_Subscription]
GO
ALTER TABLE [Audit].[PartnerSubscriptions]  WITH CHECK ADD  CONSTRAINT [FK_PartnerSubscriptions_Partner] FOREIGN KEY([PartnerId])
REFERENCES [Partner].[Partners] ([PartnerId])
GO
ALTER TABLE [Audit].[PartnerSubscriptions] CHECK CONSTRAINT [FK_PartnerSubscriptions_Partner]
GO
ALTER TABLE [Audit].[Product]  WITH CHECK ADD  CONSTRAINT [FK_Product_Category] FOREIGN KEY([CategoryId])
REFERENCES [Audit].[Category] ([CategoryId])
GO
ALTER TABLE [Audit].[Product] CHECK CONSTRAINT [FK_Product_Category]
GO
ALTER TABLE [Audit].[Product]  WITH CHECK ADD  CONSTRAINT [FK_Product_SubCategory] FOREIGN KEY([SubCategoryId])
REFERENCES [Audit].[SubCategory] ([SubCategoryId])
GO
ALTER TABLE [Audit].[Product] CHECK CONSTRAINT [FK_Product_SubCategory]
GO
ALTER TABLE [Audit].[SubCategory]  WITH CHECK ADD  CONSTRAINT [FK_SubCategory_Category] FOREIGN KEY([CategoryId])
REFERENCES [Audit].[Category] ([CategoryId])
GO
ALTER TABLE [Audit].[SubCategory] CHECK CONSTRAINT [FK_SubCategory_Category]
GO
ALTER TABLE [Audit].[UserRating]  WITH CHECK ADD  CONSTRAINT [FK_UserRating_Order] FOREIGN KEY([OrderId])
REFERENCES [Customer].[Orders] ([OrderId])
GO
ALTER TABLE [Audit].[UserRating] CHECK CONSTRAINT [FK_UserRating_Order]
GO
ALTER TABLE [Audit].[UserRating]  WITH CHECK ADD  CONSTRAINT [FK_UserRating_Product] FOREIGN KEY([ProductId])
REFERENCES [Audit].[Product] ([ProductId])
GO
ALTER TABLE [Audit].[UserRating] CHECK CONSTRAINT [FK_UserRating_Product]
GO
ALTER TABLE [Audit].[UserRating]  WITH CHECK ADD  CONSTRAINT [FK_UserRating_User] FOREIGN KEY([UserId])
REFERENCES [Customer].[Users] ([UserId])
GO
ALTER TABLE [Audit].[UserRating] CHECK CONSTRAINT [FK_UserRating_User]
GO
ALTER TABLE [Audit].[UserRating]  WITH CHECK ADD  CONSTRAINT [FK_UserRating_Vendor] FOREIGN KEY([VendorId])
REFERENCES [Vendor].[Vendors] ([VendorId])
GO
ALTER TABLE [Audit].[UserRating] CHECK CONSTRAINT [FK_UserRating_Vendor]
GO
ALTER TABLE [Audit].[VendorApprovalDecisions]  WITH CHECK ADD  CONSTRAINT [FK_ApprovalDecisions_Category] FOREIGN KEY([CategoryId])
REFERENCES [Audit].[Category] ([CategoryId])
GO
ALTER TABLE [Audit].[VendorApprovalDecisions] CHECK CONSTRAINT [FK_ApprovalDecisions_Category]
GO
ALTER TABLE [Audit].[VendorApprovalDecisions]  WITH CHECK ADD  CONSTRAINT [FK_ApprovalDecisions_SubCategory] FOREIGN KEY([SubCategoryId])
REFERENCES [Audit].[SubCategory] ([SubCategoryId])
GO
ALTER TABLE [Audit].[VendorApprovalDecisions] CHECK CONSTRAINT [FK_ApprovalDecisions_SubCategory]
GO
ALTER TABLE [Audit].[VendorApprovalDecisions]  WITH CHECK ADD  CONSTRAINT [FK_ApprovalDecisions_Vendor] FOREIGN KEY([VendorId])
REFERENCES [Vendor].[Vendors] ([VendorId])
GO
ALTER TABLE [Audit].[VendorApprovalDecisions] CHECK CONSTRAINT [FK_ApprovalDecisions_Vendor]
GO
ALTER TABLE [Audit].[VendorComplianceDocuments]  WITH CHECK ADD  CONSTRAINT [FK_ComplianceDocuments_Entity] FOREIGN KEY([EntityId])
REFERENCES [Vendor].[Entity] ([EntityId])
GO
ALTER TABLE [Audit].[VendorComplianceDocuments] CHECK CONSTRAINT [FK_ComplianceDocuments_Entity]
GO
ALTER TABLE [Audit].[VendorComplianceDocuments]  WITH CHECK ADD  CONSTRAINT [FK_ComplianceDocuments_VerifiedBy] FOREIGN KEY([VerifiedBy])
REFERENCES [Audit].[AdminUsers] ([AdminUserId])
GO
ALTER TABLE [Audit].[VendorComplianceDocuments] CHECK CONSTRAINT [FK_ComplianceDocuments_VerifiedBy]
GO
ALTER TABLE [Audit].[VendorPayments]  WITH CHECK ADD  CONSTRAINT [FK_VendorPayments_Subscription] FOREIGN KEY([SubscriptionId])
REFERENCES [Audit].[VendorSubscriptions] ([VendorSubscriptionId])
GO
ALTER TABLE [Audit].[VendorPayments] CHECK CONSTRAINT [FK_VendorPayments_Subscription]
GO
ALTER TABLE [Audit].[VendorSubscriptions]  WITH CHECK ADD  CONSTRAINT [FK_VendorSubscriptions_Partner] FOREIGN KEY([VendorId])
REFERENCES [Vendor].[Vendors] ([VendorId])
GO
ALTER TABLE [Audit].[VendorSubscriptions] CHECK CONSTRAINT [FK_VendorSubscriptions_Partner]
GO
ALTER TABLE [Chat].[ChatIssues]  WITH CHECK ADD  CONSTRAINT [FK_ChatIssues_ChatRooms] FOREIGN KEY([ChatRoomId])
REFERENCES [Chat].[ChatRooms] ([ChatRoomId])
GO
ALTER TABLE [Chat].[ChatIssues] CHECK CONSTRAINT [FK_ChatIssues_ChatRooms]
GO
ALTER TABLE [Chat].[ChatMessages]  WITH CHECK ADD FOREIGN KEY([ChatRoomId])
REFERENCES [Chat].[ChatRooms] ([ChatRoomId])
GO
ALTER TABLE [Chat].[ChatParticipants]  WITH CHECK ADD FOREIGN KEY([ChatRoomId])
REFERENCES [Chat].[ChatRooms] ([ChatRoomId])
GO
ALTER TABLE [Chat].[ChatReadReceipts]  WITH CHECK ADD FOREIGN KEY([ChatRoomId])
REFERENCES [Chat].[ChatRooms] ([ChatRoomId])
GO
ALTER TABLE [Chat].[ChatReadReceipts]  WITH CHECK ADD FOREIGN KEY([LastReadMessageId])
REFERENCES [Chat].[ChatMessages] ([ChatMessageId])
GO
ALTER TABLE [Customer].[DashboardContent]  WITH CHECK ADD  CONSTRAINT [FK_DashboardContent_Category] FOREIGN KEY([CategoryId])
REFERENCES [Audit].[Category] ([CategoryId])
GO
ALTER TABLE [Customer].[DashboardContent] CHECK CONSTRAINT [FK_DashboardContent_Category]
GO
ALTER TABLE [Customer].[DashboardContent]  WITH CHECK ADD  CONSTRAINT [FK_DashboardContent_Partner] FOREIGN KEY([PartnerId])
REFERENCES [Partner].[Partners] ([PartnerId])
GO
ALTER TABLE [Customer].[DashboardContent] CHECK CONSTRAINT [FK_DashboardContent_Partner]
GO
ALTER TABLE [Customer].[DashboardContent]  WITH CHECK ADD  CONSTRAINT [FK_DashboardContent_Product] FOREIGN KEY([ProductId])
REFERENCES [Audit].[Product] ([ProductId])
GO
ALTER TABLE [Customer].[DashboardContent] CHECK CONSTRAINT [FK_DashboardContent_Product]
GO
ALTER TABLE [Customer].[DashboardContent]  WITH CHECK ADD  CONSTRAINT [FK_DashboardContent_User] FOREIGN KEY([UserId])
REFERENCES [Customer].[Users] ([UserId])
GO
ALTER TABLE [Customer].[DashboardContent] CHECK CONSTRAINT [FK_DashboardContent_User]
GO
ALTER TABLE [Customer].[DashboardContent]  WITH CHECK ADD  CONSTRAINT [FK_DashboardContent_Vendor] FOREIGN KEY([VendorId])
REFERENCES [Vendor].[Vendors] ([VendorId])
GO
ALTER TABLE [Customer].[DashboardContent] CHECK CONSTRAINT [FK_DashboardContent_Vendor]
GO
ALTER TABLE [Customer].[ExploreContent]  WITH CHECK ADD  CONSTRAINT [FK_ExploreContent_Category] FOREIGN KEY([CategoryId])
REFERENCES [Audit].[Category] ([CategoryId])
GO
ALTER TABLE [Customer].[ExploreContent] CHECK CONSTRAINT [FK_ExploreContent_Category]
GO
ALTER TABLE [Customer].[ExploreContent]  WITH CHECK ADD  CONSTRAINT [FK_ExploreContent_Mood] FOREIGN KEY([MoodId])
REFERENCES [Customer].[ExploreMoods] ([MoodId])
GO
ALTER TABLE [Customer].[ExploreContent] CHECK CONSTRAINT [FK_ExploreContent_Mood]
GO
ALTER TABLE [Customer].[ExploreContent]  WITH CHECK ADD  CONSTRAINT [FK_ExploreContent_Need] FOREIGN KEY([NeedId])
REFERENCES [Customer].[ExploreNeeds] ([NeedId])
GO
ALTER TABLE [Customer].[ExploreContent] CHECK CONSTRAINT [FK_ExploreContent_Need]
GO
ALTER TABLE [Customer].[ExploreContent]  WITH CHECK ADD  CONSTRAINT [FK_ExploreContent_Partner] FOREIGN KEY([PartnerId])
REFERENCES [Partner].[Partners] ([PartnerId])
GO
ALTER TABLE [Customer].[ExploreContent] CHECK CONSTRAINT [FK_ExploreContent_Partner]
GO
ALTER TABLE [Customer].[ExploreContent]  WITH CHECK ADD  CONSTRAINT [FK_ExploreContent_Product] FOREIGN KEY([ProductId])
REFERENCES [Audit].[Product] ([ProductId])
GO
ALTER TABLE [Customer].[ExploreContent] CHECK CONSTRAINT [FK_ExploreContent_Product]
GO
ALTER TABLE [Customer].[ExploreContent]  WITH CHECK ADD  CONSTRAINT [FK_ExploreContent_PublishedByVendor] FOREIGN KEY([PublishedByVendorId])
REFERENCES [Vendor].[Vendors] ([VendorId])
GO
ALTER TABLE [Customer].[ExploreContent] CHECK CONSTRAINT [FK_ExploreContent_PublishedByVendor]
GO
ALTER TABLE [Customer].[ExploreContent]  WITH CHECK ADD  CONSTRAINT [FK_ExploreContent_SubCategory] FOREIGN KEY([SubCategoryId])
REFERENCES [Audit].[SubCategory] ([SubCategoryId])
GO
ALTER TABLE [Customer].[ExploreContent] CHECK CONSTRAINT [FK_ExploreContent_SubCategory]
GO
ALTER TABLE [Customer].[ExploreContent]  WITH CHECK ADD  CONSTRAINT [FK_ExploreContent_Vendor] FOREIGN KEY([VendorId])
REFERENCES [Vendor].[Vendors] ([VendorId])
GO
ALTER TABLE [Customer].[ExploreContent] CHECK CONSTRAINT [FK_ExploreContent_Vendor]
GO
ALTER TABLE [Customer].[Orders]  WITH CHECK ADD  CONSTRAINT [FK_Orders_Partner] FOREIGN KEY([PartnerId])
REFERENCES [Partner].[Partners] ([PartnerId])
GO
ALTER TABLE [Customer].[Orders] CHECK CONSTRAINT [FK_Orders_Partner]
GO
ALTER TABLE [Customer].[Orders]  WITH CHECK ADD  CONSTRAINT [FK_Orders_Payment] FOREIGN KEY([PaymentId])
REFERENCES [Customer].[Payments] ([PaymentId])
GO
ALTER TABLE [Customer].[Orders] CHECK CONSTRAINT [FK_Orders_Payment]
GO
ALTER TABLE [Customer].[Orders]  WITH CHECK ADD  CONSTRAINT [FK_Orders_Product] FOREIGN KEY([ProductId])
REFERENCES [Audit].[Product] ([ProductId])
GO
ALTER TABLE [Customer].[Orders] CHECK CONSTRAINT [FK_Orders_Product]
GO
ALTER TABLE [Customer].[Orders]  WITH CHECK ADD  CONSTRAINT [FK_Orders_Vendor] FOREIGN KEY([VendorId])
REFERENCES [Vendor].[Vendors] ([VendorId])
GO
ALTER TABLE [Customer].[Orders] CHECK CONSTRAINT [FK_Orders_Vendor]
GO
ALTER TABLE [Customer].[UserAddress]  WITH CHECK ADD  CONSTRAINT [FK_UserAddress_User] FOREIGN KEY([UserId])
REFERENCES [Customer].[Users] ([UserId])
ON DELETE CASCADE
GO
ALTER TABLE [Customer].[UserAddress] CHECK CONSTRAINT [FK_UserAddress_User]
GO
ALTER TABLE [Customer].[UserExploreInteractions]  WITH CHECK ADD  CONSTRAINT [FK_UserExploreInteractions_Content] FOREIGN KEY([ContentId])
REFERENCES [Customer].[ExploreContent] ([ContentId])
GO
ALTER TABLE [Customer].[UserExploreInteractions] CHECK CONSTRAINT [FK_UserExploreInteractions_Content]
GO
ALTER TABLE [Customer].[UserExploreInteractions]  WITH CHECK ADD  CONSTRAINT [FK_UserExploreInteractions_User] FOREIGN KEY([UserId])
REFERENCES [Customer].[Users] ([UserId])
GO
ALTER TABLE [Customer].[UserExploreInteractions] CHECK CONSTRAINT [FK_UserExploreInteractions_User]
GO
ALTER TABLE [Customer].[UserPreferences]  WITH CHECK ADD  CONSTRAINT [FK_UserPreferences_User] FOREIGN KEY([UserId])
REFERENCES [Customer].[Users] ([UserId])
ON DELETE CASCADE
GO
ALTER TABLE [Customer].[UserPreferences] CHECK CONSTRAINT [FK_UserPreferences_User]
GO
ALTER TABLE [Partner].[PartnerProduct]  WITH CHECK ADD  CONSTRAINT [FK_PartnerProduct_Partner] FOREIGN KEY([PartnerId])
REFERENCES [Partner].[Partners] ([PartnerId])
GO
ALTER TABLE [Partner].[PartnerProduct] CHECK CONSTRAINT [FK_PartnerProduct_Partner]
GO
ALTER TABLE [Partner].[PartnerProduct]  WITH CHECK ADD  CONSTRAINT [FK_PartnerProduct_Product] FOREIGN KEY([ProductId])
REFERENCES [Audit].[Product] ([ProductId])
GO
ALTER TABLE [Partner].[PartnerProduct] CHECK CONSTRAINT [FK_PartnerProduct_Product]
GO
ALTER TABLE [Partner].[Partners]  WITH CHECK ADD  CONSTRAINT [FK_Partners_Entity] FOREIGN KEY([EntityId])
REFERENCES [Partner].[Entity] ([EntityId])
GO
ALTER TABLE [Partner].[Partners] CHECK CONSTRAINT [FK_Partners_Entity]
GO
ALTER TABLE [Vendor].[EntityVendorDetails]  WITH CHECK ADD  CONSTRAINT [FK_EntityVendorDetails_Entity] FOREIGN KEY([EntityId])
REFERENCES [Vendor].[Entity] ([EntityId])
GO
ALTER TABLE [Vendor].[EntityVendorDetails] CHECK CONSTRAINT [FK_EntityVendorDetails_Entity]
GO
ALTER TABLE [Vendor].[VendorProduct]  WITH CHECK ADD  CONSTRAINT [FK_VendorProduct_Product] FOREIGN KEY([ProductId])
REFERENCES [Audit].[Product] ([ProductId])
GO
ALTER TABLE [Vendor].[VendorProduct] CHECK CONSTRAINT [FK_VendorProduct_Product]
GO
ALTER TABLE [Vendor].[VendorProduct]  WITH CHECK ADD  CONSTRAINT [FK_VendorProduct_Vendor] FOREIGN KEY([VendorId])
REFERENCES [Vendor].[Vendors] ([VendorId])
GO
ALTER TABLE [Vendor].[VendorProduct] CHECK CONSTRAINT [FK_VendorProduct_Vendor]
GO
ALTER TABLE [Vendor].[VendorProductSubscription]  WITH CHECK ADD  CONSTRAINT [FK_VPS_VendorProduct] FOREIGN KEY([VendorProductId])
REFERENCES [Vendor].[VendorProduct] ([VendorProductId])
GO
ALTER TABLE [Vendor].[VendorProductSubscription] CHECK CONSTRAINT [FK_VPS_VendorProduct]
GO
ALTER TABLE [Vendor].[Vendors]  WITH CHECK ADD  CONSTRAINT [FK_Vendors_Entity] FOREIGN KEY([EntityId])
REFERENCES [Vendor].[Entity] ([EntityId])
GO
ALTER TABLE [Vendor].[Vendors] CHECK CONSTRAINT [FK_Vendors_Entity]
GO
ALTER TABLE [Audit].[AdminUsers]  WITH CHECK ADD CHECK  (([Status]='BLOCKED' OR [Status]='RESTRICTED' OR [Status]='ACTIVE'))
GO
ALTER TABLE [Audit].[AuditLogs]  WITH CHECK ADD CHECK  (([ActorType]='ADMIN' OR [ActorType]='SYSTEM'))
GO
ALTER TABLE [Audit].[BuddyScore]  WITH CHECK ADD  CONSTRAINT [CK__BuddyScor__Total__29221CFB] CHECK  (([TotalScore]>=(0) AND [TotalScore]<=(100)))
GO
ALTER TABLE [Audit].[BuddyScore] CHECK CONSTRAINT [CK__BuddyScor__Total__29221CFB]
GO
ALTER TABLE [Audit].[BuddyScore]  WITH CHECK ADD  CONSTRAINT [CK__BuddyScor__Trust__2A164134] CHECK  (([TrustTier]='ELITE' OR [TrustTier]='HIGH' OR [TrustTier]='MEDIUM' OR [TrustTier]='LOW' OR [TrustTier]='BLOCKED'))
GO
ALTER TABLE [Audit].[BuddyScore] CHECK CONSTRAINT [CK__BuddyScor__Trust__2A164134]
GO
ALTER TABLE [Audit].[Category]  WITH CHECK ADD CHECK  (([RiskLevel]='HIGH' OR [RiskLevel]='MEDIUM' OR [RiskLevel]='LOW'))
GO
ALTER TABLE [Audit].[PartnerComplianceDocuments]  WITH CHECK ADD CHECK  (([Status]='VERIFIED' OR [Status]='PARTIAL' OR [Status]='MISSING'))
GO
ALTER TABLE [Audit].[PartnerPayments]  WITH CHECK ADD CHECK  (([PaymentStatus]='FAILED' OR [PaymentStatus]='SUCCESS'))
GO
ALTER TABLE [Audit].[PartnerSubscriptions]  WITH CHECK ADD CHECK  (([PlanType]='FIVE_YEAR' OR [PlanType]='ANNUAL' OR [PlanType]='FREE'))
GO
ALTER TABLE [Audit].[PartnerSubscriptions]  WITH CHECK ADD CHECK  (([Status]='FAILED' OR [Status]='EXPIRED' OR [Status]='ACTIVE'))
GO
ALTER TABLE [Audit].[Product]  WITH CHECK ADD CHECK  (([RiskLevel]='HIGH' OR [RiskLevel]='MEDIUM' OR [RiskLevel]='LOW'))
GO
ALTER TABLE [Audit].[SubCategory]  WITH CHECK ADD CHECK  (([RiskLevel]='HIGH' OR [RiskLevel]='MEDIUM' OR [RiskLevel]='LOW'))
GO
ALTER TABLE [Audit].[VendorApprovalDecisions]  WITH CHECK ADD CHECK  (([ApprovalMode]='MANUAL' OR [ApprovalMode]='AUTO'))
GO
ALTER TABLE [Audit].[VendorApprovalDecisions]  WITH CHECK ADD CHECK  (([Decision]='BLOCKED' OR [Decision]='APRROVED' OR [Decision]='PENDING'))
GO
ALTER TABLE [Audit].[VendorApprovalDecisions]  WITH CHECK ADD CHECK  (([EntityType]='PARTNER' OR [EntityType]='VENDOR'))
GO
ALTER TABLE [Audit].[VendorComplianceDocuments]  WITH CHECK ADD  CONSTRAINT [CK__VendorCom__Statu__19DFD96B] CHECK  (([Status]='VERIFIED' OR [Status]='PARTIAL' OR [Status]='MISSING'))
GO
ALTER TABLE [Audit].[VendorComplianceDocuments] CHECK CONSTRAINT [CK__VendorCom__Statu__19DFD96B]
GO
ALTER TABLE [Audit].[VendorPayments]  WITH CHECK ADD  CONSTRAINT [CK__VendorPay__Payme__4B7734FF] CHECK  (([PaymentStatus]='FAILED' OR [PaymentStatus]='SUCCESS'))
GO
ALTER TABLE [Audit].[VendorPayments] CHECK CONSTRAINT [CK__VendorPay__Payme__4B7734FF]
GO
ALTER TABLE [Audit].[VendorSubscriptions]  WITH CHECK ADD  CONSTRAINT [CK__VendorSub__PlanT__3D2915A8] CHECK  (([PlanType]='FIVE_YEAR' OR [PlanType]='ANNUAL' OR [PlanType]='FREE'))
GO
ALTER TABLE [Audit].[VendorSubscriptions] CHECK CONSTRAINT [CK__VendorSub__PlanT__3D2915A8]
GO
ALTER TABLE [Audit].[VendorSubscriptions]  WITH CHECK ADD  CONSTRAINT [CK__VendorSub__Statu__3E1D39E1] CHECK  (([Status]='FAILED' OR [Status]='EXPIRED' OR [Status]='ACTIVE'))
GO
ALTER TABLE [Audit].[VendorSubscriptions] CHECK CONSTRAINT [CK__VendorSub__Statu__3E1D39E1]
GO
ALTER TABLE [Chat].[ChatIssues]  WITH CHECK ADD  CONSTRAINT [CK_ChatIssues_IssueReason] CHECK  (([IssueReason]='cancel' OR [IssueReason]='late_delivery' OR [IssueReason]='prepone' OR [IssueReason]='postpone'))
GO
ALTER TABLE [Chat].[ChatIssues] CHECK CONSTRAINT [CK_ChatIssues_IssueReason]
GO
ALTER TABLE [Chat].[ChatIssues]  WITH CHECK ADD  CONSTRAINT [CK_ChatIssues_RaisedByRole] CHECK  (([RaisedByRole]='support' OR [RaisedByRole]='delivery_partner' OR [RaisedByRole]='vendor' OR [RaisedByRole]='customer'))
GO
ALTER TABLE [Chat].[ChatIssues] CHECK CONSTRAINT [CK_ChatIssues_RaisedByRole]
GO
ALTER TABLE [Chat].[ChatIssues]  WITH CHECK ADD  CONSTRAINT [CK_ChatIssues_ResolvedByRole] CHECK  (([ResolvedByRole] IS NULL OR ([ResolvedByRole]='support' OR [ResolvedByRole]='delivery_partner' OR [ResolvedByRole]='vendor' OR [ResolvedByRole]='customer')))
GO
ALTER TABLE [Chat].[ChatIssues] CHECK CONSTRAINT [CK_ChatIssues_ResolvedByRole]
GO
ALTER TABLE [Chat].[ChatIssues]  WITH CHECK ADD  CONSTRAINT [CK_ChatIssues_Status] CHECK  (([Status]='force_closed' OR [Status]='confirmed' OR [Status]='resolution_proposed' OR [Status]='open'))
GO
ALTER TABLE [Chat].[ChatIssues] CHECK CONSTRAINT [CK_ChatIssues_Status]
GO
ALTER TABLE [Chat].[ChatMessages]  WITH CHECK ADD  CONSTRAINT [CK_ChatMessages_Role] CHECK  (([SenderRole]='support' OR [SenderRole]='delivery_partner' OR [SenderRole]='vendor' OR [SenderRole]='customer'))
GO
ALTER TABLE [Chat].[ChatMessages] CHECK CONSTRAINT [CK_ChatMessages_Role]
GO
ALTER TABLE [Chat].[ChatMessages]  WITH CHECK ADD  CONSTRAINT [CK_ChatMessages_Type] CHECK  (([MessageType]='system' OR [MessageType]='image' OR [MessageType]='text'))
GO
ALTER TABLE [Chat].[ChatMessages] CHECK CONSTRAINT [CK_ChatMessages_Type]
GO
ALTER TABLE [Chat].[ChatParticipants]  WITH CHECK ADD  CONSTRAINT [CK_ChatParticipants_Role] CHECK  (([Role]='support' OR [Role]='delivery_partner' OR [Role]='vendor' OR [Role]='customer'))
GO
ALTER TABLE [Chat].[ChatParticipants] CHECK CONSTRAINT [CK_ChatParticipants_Role]
GO
ALTER TABLE [Chat].[ChatRooms]  WITH CHECK ADD  CONSTRAINT [CK_ChatRooms_IssueReason] CHECK  (([IssueReason] IS NULL OR ([IssueReason]='cancel' OR [IssueReason]='late_delivery' OR [IssueReason]='prepone' OR [IssueReason]='postpone')))
GO
ALTER TABLE [Chat].[ChatRooms] CHECK CONSTRAINT [CK_ChatRooms_IssueReason]
GO
ALTER TABLE [Chat].[ChatRooms]  WITH CHECK ADD  CONSTRAINT [CK_ChatRooms_Status] CHECK  (([Status]='closed' OR [Status]='resolved' OR [Status]='resolution_requested' OR [Status]='active'))
GO
ALTER TABLE [Chat].[ChatRooms] CHECK CONSTRAINT [CK_ChatRooms_Status]
GO
ALTER TABLE [Customer].[DashboardContent]  WITH CHECK ADD CHECK  (([ContentType]='CURATED_OFFER' OR [ContentType]='LIVE_ACTIVITY' OR [ContentType]='WEATHER_ALERT' OR [ContentType]='PROMOTIONAL' OR [ContentType]='NEWS' OR [ContentType]='RECOMMENDATION' OR [ContentType]='AI_PICK' OR [ContentType]='AI_SUGGESTION'))
GO
ALTER TABLE [Customer].[ExploreContent]  WITH CHECK ADD CHECK  (([ApprovalStatus]='AUTO_APPROVED' OR [ApprovalStatus]='REJECTED' OR [ApprovalStatus]='APPROVED' OR [ApprovalStatus]='PENDING'))
GO
ALTER TABLE [Customer].[ExploreContent]  WITH CHECK ADD CHECK  (([ContentType]='PERSONALIZED' OR [ContentType]='FEATURED' OR [ContentType]='QUICK_ACTION' OR [ContentType]='BUNDLE' OR [ContentType]='CATEGORY' OR [ContentType]='NEED' OR [ContentType]='MOOD'))
GO
ALTER TABLE [Customer].[ExploreContent]  WITH CHECK ADD CHECK  (([PublishedBy]='SYSTEM' OR [PublishedBy]='ADMIN' OR [PublishedBy]='VENDOR' OR [PublishedBy]='LLM'))
GO
ALTER TABLE [Customer].[Orders]  WITH CHECK ADD  CONSTRAINT [CK__Orders__OrderStatus__03F0984C] CHECK  (([OrderStatus]='PENDING' OR [OrderStatus]='ACCEPTED' OR [OrderStatus]='INPROGRESS' OR [OrderStatus]='OUT FOR DELIVERY' OR [OrderStatus]='COMLETED' OR [OrderStatus]='CANCELLED'))
GO
ALTER TABLE [Customer].[Orders] CHECK CONSTRAINT [CK__Orders__OrderStatus__03F0984C]
GO
ALTER TABLE [Customer].[Orders]  WITH CHECK ADD  CONSTRAINT [CK__Orders__RiskLeve__03F0984C] CHECK  (([RiskLevel]='HIGH' OR [RiskLevel]='MEDIUM' OR [RiskLevel]='LOW'))
GO
ALTER TABLE [Customer].[Orders] CHECK CONSTRAINT [CK__Orders__RiskLeve__03F0984C]
GO
ALTER TABLE [Customer].[Payments]  WITH CHECK ADD  CONSTRAINT [CK__Payments__Paymen__7E37BEF6] CHECK  (([PaymentStatus]='FAILED' OR [PaymentStatus]='SUCCESS'))
GO
ALTER TABLE [Customer].[Payments] CHECK CONSTRAINT [CK__Payments__Paymen__7E37BEF6]
GO
ALTER TABLE [Customer].[UserAddress]  WITH CHECK ADD CHECK  (([AddressType]='BILLING' OR [AddressType]='DELIVERY' OR [AddressType]='OTHER' OR [AddressType]='WORK' OR [AddressType]='HOME'))
GO
ALTER TABLE [Customer].[UserExploreInteractions]  WITH CHECK ADD CHECK  (([InteractionType]='FAVORITE' OR [InteractionType]='SHARE' OR [InteractionType]='ORDER' OR [InteractionType]='CLICK' OR [InteractionType]='VIEW'))
GO
ALTER TABLE [Customer].[UserPreferences]  WITH CHECK ADD CHECK  (([PreferenceType]='OTHER' OR [PreferenceType]='DIETARY' OR [PreferenceType]='LANGUAGE' OR [PreferenceType]='NOTIFICATION' OR [PreferenceType]='PAYMENT_METHOD' OR [PreferenceType]='PRODUCT' OR [PreferenceType]='VENDOR' OR [PreferenceType]='SERVICE_CATEGORY'))
GO
ALTER TABLE [Customer].[Users]  WITH CHECK ADD CHECK  (([Status]='BLOCKED' OR [Status]='RESTRICTED' OR [Status]='ACTIVE'))
GO
ALTER TABLE [Partner].[Entity]  WITH CHECK ADD CHECK  (([RiskLevel]='HIGH' OR [RiskLevel]='MEDIUM' OR [RiskLevel]='LOW'))
GO
ALTER TABLE [Partner].[PartnerProduct]  WITH CHECK ADD CHECK  (([RiskLevel]='HIGH' OR [RiskLevel]='MEDIUM' OR [RiskLevel]='LOW'))
GO
ALTER TABLE [Vendor].[Entity]  WITH CHECK ADD  CONSTRAINT [CK__Entity__RiskLeve__47DBAE45] CHECK  (([RiskLevel]='HIGH' OR [RiskLevel]='MEDIUM' OR [RiskLevel]='LOW'))
GO
ALTER TABLE [Vendor].[Entity] CHECK CONSTRAINT [CK__Entity__RiskLeve__47DBAE45]
GO
ALTER TABLE [Vendor].[VendorProduct]  WITH CHECK ADD CHECK  (([RiskLevel]='HIGH' OR [RiskLevel]='MEDIUM' OR [RiskLevel]='LOW'))
GO
ALTER TABLE [Vendor].[VendorProductSubscription]  WITH CHECK ADD CHECK  (([RiskLevel]='HIGH' OR [RiskLevel]='MEDIUM' OR [RiskLevel]='LOW'))
GO
ALTER TABLE [Vendor].[Vendors]  WITH CHECK ADD  CONSTRAINT [CK__Vendors__Onboard__66603565] CHECK  (([OnboardingStatus]='BLOCKED' OR [OnboardingStatus]='APPROVED' OR [OnboardingStatus]='SUBMITTED' OR [OnboardingStatus]='DRAFT'))
GO
ALTER TABLE [Vendor].[Vendors] CHECK CONSTRAINT [CK__Vendors__Onboard__66603565]
GO
/****** Object:  StoredProcedure [Audit].[sp_GetAdminDashboardDetails]    Script Date: 15-02-2026 20:06:59 ******/
SET ANSI_NULLS ON
GO
SET QUOTED_IDENTIFIER ON
GO

-- =============================================
-- Author:      Admin Portal Team
-- Create date: 2026-02-14
-- Description: Retrieves dashboard data including metrics, recent activities, 
--              vendor management, category management, and audit compliance
-- =============================================
CREATE PROCEDURE [Audit].[sp_GetAdminDashboardDetails]
    @FromDate DATETIME2(7) = NULL,  -- Optional: Filter for period comparison
    @ToDate DATETIME2(7) = NULL      -- Optional: Filter for current period
AS
BEGIN
    SET NOCOUNT ON;

    -- Set default date range if not provided (last 30 days)
    IF @ToDate IS NULL
        SET @ToDate = SYSDATETIME();
    
    IF @FromDate IS NULL
        SET @FromDate = DATEADD(DAY, -30, @ToDate);

    DECLARE @PreviousFromDate DATETIME2(7) = DATEADD(DAY, -30, @FromDate);
    DECLARE @PreviousToDate DATETIME2(7) = @FromDate;

    -- =============================================
    -- 1. DASHBOARD METRICS (Top Cards)
    -- =============================================
    
    -- Total Users
    DECLARE @TotalUsers INT;
    DECLARE @PreviousUsers INT;
    
    SELECT @TotalUsers = COUNT(*)
    FROM [Customer].[Users]
    WHERE CreatedDate <= @ToDate;
    
    SELECT @PreviousUsers = COUNT(*)
    FROM [Customer].[Users]
    WHERE CreatedDate <= @PreviousToDate;
    
    -- Active Vendors
    DECLARE @ActiveVendors INT;
    DECLARE @PreviousVendors INT;
    
    SELECT @ActiveVendors = COUNT(DISTINCT v.VendorId)
    FROM [Vendor].[Vendors] v
    INNER JOIN [Audit].[VendorApprovalDecisions] vad ON v.VendorId = vad.VendorId
    WHERE v.CreatedDate <= @ToDate;
    
    SELECT @PreviousVendors = COUNT(DISTINCT v.VendorId)
    FROM [Vendor].[Vendors] v
    INNER JOIN [Audit].[VendorApprovalDecisions] vad ON v.VendorId = vad.VendorId
    WHERE v.CreatedDate <= @PreviousToDate;
    
    -- Categories Count
    DECLARE @TotalCategories INT;
    DECLARE @PreviousCategories INT;
    
    SELECT @TotalCategories = COUNT(*)
    FROM [Audit].[Category]
    WHERE CreatedDate <= @ToDate;
    
    SELECT @PreviousCategories = COUNT(*)
    FROM [Audit].[Category]
    WHERE CreatedDate <= @PreviousToDate;
    
    -- Audit Compliance (Refund amount)
    DECLARE @AuditCompliance DECIMAL(18,2);
    DECLARE @PreviousAuditCompliance DECIMAL(18,2);
    
    -- This is a placeholder - adjust based on your actual refund/compliance logic
    SELECT @AuditCompliance = 1059; -- Replace with actual calculation
    SELECT @PreviousAuditCompliance = 0; -- Replace with actual calculation
    
    -- Return Metrics
    SELECT 
        'TOTAL_USERS' AS MetricType,
        @TotalUsers AS CurrentValue,
        @TotalUsers - @PreviousUsers AS ChangeFromLastPeriod,
        CASE 
            WHEN @PreviousUsers > 0 THEN 
                CAST((@TotalUsers - @PreviousUsers) * 100.0 / @PreviousUsers AS DECIMAL(10,2))
            ELSE 0 
        END AS PercentageChange
    UNION ALL
    SELECT 
        'ACTIVE_VENDORS',
        @ActiveVendors,
        @ActiveVendors - @PreviousVendors,
        CASE 
            WHEN @PreviousVendors > 0 THEN 
                CAST((@ActiveVendors - @PreviousVendors) * 100.0 / @PreviousVendors AS DECIMAL(10,2))
            ELSE 0 
        END
    UNION ALL
    SELECT 
        'CATEGORIES',
        @TotalCategories,
        @TotalCategories - @PreviousCategories,
        CASE 
            WHEN @PreviousCategories > 0 THEN 
                CAST((@TotalCategories - @PreviousCategories) * 100.0 / @PreviousCategories AS DECIMAL(10,2))
            ELSE 0 
        END
    UNION ALL
    SELECT 
        'AUDIT_COMPLIANCE',
        @AuditCompliance,
        @AuditCompliance - @PreviousAuditCompliance,
        CASE 
            WHEN @PreviousAuditCompliance > 0 THEN 
                CAST((@AuditCompliance - @PreviousAuditCompliance) * 100.0 / @PreviousAuditCompliance AS DECIMAL(10,2))
            ELSE 0 
        END;

    -- =============================================
    -- 2. RECENT ACTIVITIES
    -- =============================================
    SELECT TOP 10
       -- COALESCE(u.Phone, 'N/A') AS UserName,
		e.EntityName as Name,
        CASE 
            WHEN vad.EntityType = 'VENDOR' THEN 'Vendor'
            WHEN vad.EntityType = 'PARTNER' THEN 'Partner'
            ELSE 'User'
        END AS AccessRole,
        CASE 
            WHEN vad.Decision = 'PENDING' THEN 'New User'
            WHEN vad.Decision = 'APRROVED' THEN 'Role Elevation Request'
            WHEN vcd.Status = 'MISSING' THEN 'Update user documentation'
            ELSE 'General Request'
        END AS Request,
        CASE 
            WHEN vad.Decision = 'PENDING' THEN 'Pending'
            WHEN vad.Decision = 'APRROVED' THEN 'Completed'
            WHEN vad.Decision = 'BLOCKED' THEN 'Blocked'
            WHEN vcd.Status = 'MISSING' THEN 'Pending'
            WHEN vcd.Status = 'PARTIAL' THEN 'Pending'
            ELSE 'Delayed'
        END AS Status,
        COALESCE(vad.ModifiedDate, vcd.ModifiedDate, vad.CreatedDate) AS ActivityDate
    FROM [Audit].[VendorApprovalDecisions] vad
    LEFT JOIN [Vendor].[Vendors] v ON vad.VendorId = v.VendorId
    LEFT JOIN [Vendor].Entity e ON v.EntityId = e.EntityId
    --LEFT JOIN [Customer].[Users] u ON 1=1 -- Join logic needs actual relationship
    LEFT JOIN [Audit].[VendorComplianceDocuments] vcd ON vcd.EntityId = v.EntityId
    
    ORDER BY COALESCE(vad.ModifiedDate, vad.CreatedDate) DESC;

    -- =============================================
    -- 3. AUDIT & COMPLIANCE SUMMARY
    -- =============================================
    DECLARE @CompletedAudits INT;
    DECLARE @PendingAudits INT;
    DECLARE @NotStartedAudits INT;
    DECLARE @TotalAudits INT;
    
    SELECT 
        @CompletedAudits = SUM(CASE WHEN Status = 'VERIFIED' THEN 1 ELSE 0 END),
        @PendingAudits = SUM(CASE WHEN Status = 'PARTIAL' THEN 1 ELSE 0 END),
        @NotStartedAudits = SUM(CASE WHEN Status = 'MISSING' THEN 1 ELSE 0 END),
        @TotalAudits = COUNT(*)
    FROM [Audit].[VendorComplianceDocuments]
    WHERE CreatedDate >= @FromDate AND CreatedDate <= @ToDate;
    
    SELECT 
        'Completed Audits' AS AuditStatus,
        @CompletedAudits AS Count,
        CASE WHEN @TotalAudits > 0 THEN 
            CAST(@CompletedAudits * 100.0 / @TotalAudits AS INT) 
        ELSE 0 END AS Percentage
    UNION ALL
    SELECT 
        'Pending Audits',
        @PendingAudits,
        CASE WHEN @TotalAudits > 0 THEN 
            CAST(@PendingAudits * 100.0 / @TotalAudits AS INT) 
        ELSE 0 END
    UNION ALL
    SELECT 
        'Not Started',
        @NotStartedAudits,
        CASE WHEN @TotalAudits > 0 THEN 
            CAST(@NotStartedAudits * 100.0 / @TotalAudits AS INT) 
        ELSE 0 END;

    -- =============================================
    -- 4. VENDOR MANAGEMENT
    -- =============================================
    SELECT TOP 10
        e.EntityName AS VendorName,
        c.CategoryName AS Category,
        CASE 
            WHEN vad.Decision = 'PENDING' THEN 'New User'
            WHEN vad.Decision = 'APRROVED' THEN 'Role Elevation Request'
            ELSE 'Update user documentation'
        END AS Request,
        CASE 
            WHEN vad.Decision = 'PENDING' THEN 'Pending'
            WHEN vad.Decision = 'APRROVED' THEN 'Completed'
            ELSE 'Delayed'
        END AS Status,
        vad.ModifiedDate AS LastUpdated
    FROM [Audit].[VendorApprovalDecisions] vad
	
    INNER JOIN [Vendor].[Vendors] v ON vad.VendorId = v.VendorId
	INNER JOIN [Vendor].Entity e ON v.EntityId = e.EntityId
    INNER JOIN [Audit].[Category] c ON vad.CategoryId = c.CategoryId
	--INNER JOIN [Vendor].[Entity]] e ON v.VendorId = e.VendorId
    WHERE vad.CreatedDate >= DATEADD(DAY, -30, @ToDate)
    ORDER BY vad.ModifiedDate DESC;

    -- =============================================
    -- 5. CATEGORY MANAGEMENT
    -- =============================================
    SELECT 
        c.CategoryName AS Category,
        c.CategoryName AS Description, -- Use a separate description field if available
        COUNT(DISTINCT sc.SubCategoryId) AS Items
    FROM [Audit].[Category] c
    LEFT JOIN [Audit].[SubCategory] sc ON c.CategoryId = sc.CategoryId
    GROUP BY c.CategoryId, c.CategoryName
    ORDER BY c.CategoryName;

END
GO
/****** Object:  StoredProcedure [Audit].[usp_GetEntityTypesByCategoryName]    Script Date: 15-02-2026 20:06:59 ******/
SET ANSI_NULLS ON
GO
SET QUOTED_IDENTIFIER ON
GO
CREATE PROCEDURE [Audit].[usp_GetEntityTypesByCategoryName]
    @CategoryName NVARCHAR(150)
AS
BEGIN
    SET NOCOUNT ON;
    
    -- Validate input parameter
    IF @CategoryName IS NULL OR LTRIM(RTRIM(@CategoryName)) = ''
    BEGIN
        RAISERROR('CategoryName parameter cannot be null or empty.', 16, 1);
        RETURN -1;
    END
    
    -- Check if category exists
    IF NOT EXISTS (SELECT 1 FROM [Audit].[Category] WHERE [CategoryName] = @CategoryName)
    BEGIN
        RAISERROR('Category "%s" does not exist.', 16, 1, @CategoryName);
        RETURN -1;
    END
    
    -- Return EntityTypes associated with the CategoryName
    SELECT 
        et.[EntityTypeId],
        et.[EntityTypeName],
        c.[CategoryId],
        c.[CategoryName],
        c.[RiskLevel],
        c.[IsBlocked],
        cet.[CreatedDate] AS MappingCreatedDate
    FROM 
        [Audit].[EntityType] et
    INNER JOIN 
        [Audit].[CategoryEntityType] cet ON et.[EntityTypeId] = cet.[EntityTypeId]
    INNER JOIN 
        [Audit].[Category] c ON cet.[CategoryId] = c.[CategoryId]
    WHERE 
        c.[CategoryName] = @CategoryName
    ORDER BY 
        et.[EntityTypeName];
    
    RETURN 0;
END
GO
/****** Object:  StoredProcedure [Audit].[usp_GetSubCategoriesByCategoryId]    Script Date: 15-02-2026 20:06:59 ******/
SET ANSI_NULLS ON
GO
SET QUOTED_IDENTIFIER ON
GO

-- Create the stored procedure
CREATE PROCEDURE [Audit].[usp_GetSubCategoriesByCategoryId]
    @CategoryId UNIQUEIDENTIFIER
AS
BEGIN
    SET NOCOUNT ON;
    
    BEGIN TRY
        -- Validate input parameter
        IF @CategoryId IS NULL
        BEGIN
            RAISERROR('CategoryId cannot be NULL', 16, 1);
            RETURN;
        END
        
        -- Check if CategoryId exists
        IF NOT EXISTS (SELECT 1 FROM [Audit].[Category] WHERE [CategoryId] = @CategoryId)
        BEGIN
            RAISERROR('CategoryId does not exist', 16, 1);
            RETURN;
        END
        
        -- Select subcategories that are not blocked
        SELECT 
            [SubCategoryId],
            [SubCategoryName],
            [CategoryId],
            [RiskLevel],
            [CreatedDate],
            [ModifiedDate]
        FROM 
            [Audit].[SubCategory]
        WHERE 
            [CategoryId] = @CategoryId
            AND ([IsBlocked] = 0 OR [IsBlocked] IS NULL)
        ORDER BY 
            [SubCategoryName] ASC;
            
    END TRY
    BEGIN CATCH
        -- Error handling
        DECLARE @ErrorMessage NVARCHAR(4000) = ERROR_MESSAGE();
        DECLARE @ErrorSeverity INT = ERROR_SEVERITY();
        DECLARE @ErrorState INT = ERROR_STATE();
        
        RAISERROR(@ErrorMessage, @ErrorSeverity, @ErrorState);
    END CATCH
END
GO
/****** Object:  StoredProcedure [Audit].[usp_UpdatePartnerStatus]    Script Date: 15-02-2026 20:06:59 ******/
SET ANSI_NULLS ON
GO
SET QUOTED_IDENTIFIER ON
GO
CREATE PROCEDURE [Audit].[usp_UpdatePartnerStatus]
   @DecisionId uniqueIdentifier,@VendorId uniqueIdentifier,@Decision NVARCHAR(200),@ReasonCodes NVARCHAR(MAX),@EntityType NVARCHAR(10)
AS
BEGIN
UPDATE [Audit].[VendorApprovalDecisions] 
SET Decision = @Decision, ReasonCodes = @ReasonCodes WHERE DecisionId = @DecisionId 

IF @EntityType = 'VENDOR' BEGIN
UPDATE Vendor.Vendors SET [OnboardingStatus] = @Decision where VendorId = @VendorId;
END

END
GO
/****** Object:  StoredProcedure [Audit].[usp_UpsertCategoryWithSubCategory]    Script Date: 15-02-2026 20:06:59 ******/
SET ANSI_NULLS ON
GO
SET QUOTED_IDENTIFIER ON
GO

CREATE   PROCEDURE [Audit].[usp_UpsertCategoryWithSubCategory]
    -- Category Parameters
    @CategoryId UNIQUEIDENTIFIER = NULL,
    @CategoryName NVARCHAR(150) = NULL,
    @CategoryRiskLevel NVARCHAR(20) = NULL,
    @CategoryIsBlocked BIT = NULL,
    
    -- SubCategory Parameters
    @SubCategoryId UNIQUEIDENTIFIER = NULL,
    @SubCategoryName NVARCHAR(150) = NULL,
    @SubCategoryRiskLevel NVARCHAR(20) = NULL,
    @SubCategoryIsBlocked BIT = NULL
AS
BEGIN
    SET NOCOUNT ON;
    
    BEGIN TRY
        BEGIN TRANSACTION;
        
        -- Declare variables for return values
        DECLARE @FinalCategoryId UNIQUEIDENTIFIER;
        DECLARE @FinalSubCategoryId UNIQUEIDENTIFIER;
        DECLARE @CurrentDateTime DATETIME2(7) = SYSDATETIME();
        
        -- ========================================
        -- HANDLE CATEGORY UPSERT
        -- ========================================
        IF @CategoryId IS NOT NULL
        BEGIN
            -- Check if Category exists
            IF EXISTS (SELECT 1 FROM [Audit].[Category] WHERE CategoryId = @CategoryId)
            BEGIN
                -- UPDATE existing Category
                UPDATE [Audit].[Category]
                SET 
                    CategoryName = ISNULL(@CategoryName, CategoryName),
                    RiskLevel = ISNULL(@CategoryRiskLevel, RiskLevel),
                    IsBlocked = ISNULL(@CategoryIsBlocked, IsBlocked),
                    ModifiedDate = @CurrentDateTime,
                    RowStamp = @CurrentDateTime
                WHERE CategoryId = @CategoryId;
                
                SET @FinalCategoryId = @CategoryId;
            END
            ELSE
            BEGIN
                -- INSERT new Category with provided CategoryId
                IF @CategoryName IS NULL
                BEGIN
                    RAISERROR('CategoryName is required for INSERT operation', 16, 1);
                    RETURN;
                END
                
                SET @FinalCategoryId = @CategoryId;
                
                INSERT INTO [Audit].[Category]
                (
                    CategoryId,
                    CategoryName,
                    RiskLevel,
                    IsBlocked,
                    CreatedDate,
                    RowStamp
                )
                VALUES
                (
                    @FinalCategoryId,
                    @CategoryName,
                    @CategoryRiskLevel,
                    ISNULL(@CategoryIsBlocked, 0),
                    @CurrentDateTime,
                    @CurrentDateTime
                );
            END
        END
        ELSE IF @CategoryName IS NOT NULL
        BEGIN
            -- INSERT new Category with auto-generated CategoryId
            SET @FinalCategoryId = NEWID();
            
            INSERT INTO [Audit].[Category]
            (
                CategoryId,
                CategoryName,
                RiskLevel,
                IsBlocked,
                CreatedDate,
                RowStamp
            )
            VALUES
            (
                @FinalCategoryId,
                @CategoryName,
                @CategoryRiskLevel,
                ISNULL(@CategoryIsBlocked, 0),
                @CurrentDateTime,
                @CurrentDateTime
            );
        END
        
        -- ========================================
        -- HANDLE SUBCATEGORY UPSERT
        -- ========================================
        IF @SubCategoryId IS NOT NULL
        BEGIN
            -- Check if SubCategory exists
            IF EXISTS (SELECT 1 FROM [Audit].[SubCategory] WHERE SubCategoryId = @SubCategoryId)
            BEGIN
                -- UPDATE existing SubCategory
                UPDATE [Audit].[SubCategory]
                SET 
                    CategoryId = ISNULL(@FinalCategoryId, CategoryId),
                    SubCategoryName = ISNULL(@SubCategoryName, SubCategoryName),
                    RiskLevel = ISNULL(@SubCategoryRiskLevel, RiskLevel),
                    IsBlocked = ISNULL(@SubCategoryIsBlocked, IsBlocked),
                    ModifiedDate = @CurrentDateTime,
                    RowStamp = @CurrentDateTime
                WHERE SubCategoryId = @SubCategoryId;
                
                SET @FinalSubCategoryId = @SubCategoryId;
            END
            ELSE
            BEGIN
                -- INSERT new SubCategory with provided SubCategoryId
                IF @SubCategoryName IS NULL
                BEGIN
                    RAISERROR('SubCategoryName is required for INSERT operation', 16, 1);
                    RETURN;
                END
                
                IF @FinalCategoryId IS NULL
                BEGIN
                    RAISERROR('CategoryId is required for SubCategory INSERT operation', 16, 1);
                    RETURN;
                END
                
                SET @FinalSubCategoryId = @SubCategoryId;
                
                INSERT INTO [Audit].[SubCategory]
                (
                    SubCategoryId,
                    CategoryId,
                    SubCategoryName,
                    RiskLevel,
                    IsBlocked,
                    CreatedDate,
                    RowStamp
                )
                VALUES
                (
                    @FinalSubCategoryId,
                    @FinalCategoryId,
                    @SubCategoryName,
                    @SubCategoryRiskLevel,
                    ISNULL(@SubCategoryIsBlocked, 0),
                    @CurrentDateTime,
                    @CurrentDateTime
                );
            END
        END
        ELSE IF @SubCategoryName IS NOT NULL
        BEGIN
            -- INSERT new SubCategory with auto-generated SubCategoryId
            IF @FinalCategoryId IS NULL
            BEGIN
                RAISERROR('CategoryId is required for SubCategory INSERT operation', 16, 1);
                RETURN;
            END
            
            SET @FinalSubCategoryId = NEWID();
            
            INSERT INTO [Audit].[SubCategory]
            (
                SubCategoryId,
                CategoryId,
                SubCategoryName,
                RiskLevel,
                IsBlocked,
                CreatedDate,
                RowStamp
            )
            VALUES
            (
                @FinalSubCategoryId,
                @FinalCategoryId,
                @SubCategoryName,
                @SubCategoryRiskLevel,
                ISNULL(@SubCategoryIsBlocked, 0),
                @CurrentDateTime,
                @CurrentDateTime
            );
        END
        
        COMMIT TRANSACTION;
        
        -- Return the IDs of inserted/updated records
        SELECT 
            @FinalCategoryId AS CategoryId,
            @FinalSubCategoryId AS SubCategoryId,
            'SUCCESS' AS Status,
            'Operation completed successfully' AS Message;
            
    END TRY
    BEGIN CATCH
        IF @@TRANCOUNT > 0
            ROLLBACK TRANSACTION;
            
        -- Return error information
        SELECT 
            NULL AS CategoryId,
            NULL AS SubCategoryId,
            'ERROR' AS Status,
            ERROR_MESSAGE() AS Message,
            ERROR_NUMBER() AS ErrorNumber,
            ERROR_LINE() AS ErrorLine;
            
        THROW;
    END CATCH
END
GO
/****** Object:  StoredProcedure [Audit].[USP_UpsertUserRating]    Script Date: 15-02-2026 20:06:59 ******/
SET ANSI_NULLS ON
GO
SET QUOTED_IDENTIFIER ON
GO

CREATE PROCEDURE [Audit].[USP_UpsertUserRating]
    @UserRatings [Audit].[UDT_UserRating] READONLY
AS
BEGIN
    SET NOCOUNT ON;

    BEGIN TRY
        BEGIN TRANSACTION;

        DECLARE @OutputResults TABLE
        (
            [Action]       NVARCHAR(10),
            [UserRatingId] UNIQUEIDENTIFIER
        );

        MERGE [Audit].[UserRating] AS Target
        USING @UserRatings AS Source
        ON Target.[UserRatingId] = Source.[UserRatingId]

        -- Update existing records
        WHEN MATCHED THEN
            UPDATE SET
                Target.[UserId]         = Source.[UserId],
                Target.[OrderId]        = Source.[OrderId],
                Target.[VendorId]       = Source.[VendorId],
                Target.[ProductId]      = Source.[ProductId],
                Target.[VendorRating]   = Source.[VendorRating],
                Target.[ProductRating]  = Source.[ProductRating],
                Target.[ReviewComments] = Source.[ReviewComments],
                Target.[ModifiedDate]   = SYSDATETIME(),
                Target.[RowStamp]       = SYSDATETIME()

        -- Insert new records
        WHEN NOT MATCHED BY TARGET THEN
            INSERT
            (
                [UserRatingId],
                [UserId],
                [OrderId],
                [VendorId],
                [ProductId],
                [VendorRating],
                [ProductRating],
                [ReviewComments],
                [CreatedDate],
                [RowStamp]
            )
            VALUES
            (
                ISNULL(Source.[UserRatingId], NEWID()),
                Source.[UserId],
                Source.[OrderId],
                Source.[VendorId],
                Source.[ProductId],
                Source.[VendorRating],
                Source.[ProductRating],
                Source.[ReviewComments],
                SYSDATETIME(),
                SYSDATETIME()
            )
        OUTPUT $action AS [Action], Inserted.[UserRatingId]
        INTO @OutputResults;

        COMMIT TRANSACTION;

        -- Return created or updated UserRatingIds with action type
        SELECT 
            [Action],
            [UserRatingId]
        FROM @OutputResults;
    END TRY
    BEGIN CATCH
        IF @@TRANCOUNT > 0
            ROLLBACK TRANSACTION;

        THROW;
    END CATCH
END
GO
/****** Object:  StoredProcedure [Chat].[usp_AddChatParticipant]    Script Date: 15-02-2026 20:06:59 ******/
SET ANSI_NULLS ON
GO
SET QUOTED_IDENTIFIER ON
GO

-- 6. Add Chat Participant (with duplicate check)
CREATE   PROCEDURE [Chat].[usp_AddChatParticipant]
    @ChatRoomId UNIQUEIDENTIFIER,
    @UserId     NVARCHAR(255),
    @Role       NVARCHAR(20)
AS
BEGIN
    SET NOCOUNT ON;

    -- If already exists and left, rejoin
    IF EXISTS (
        SELECT 1 FROM Chat.ChatParticipants
        WHERE ChatRoomId = @ChatRoomId AND UserId = @UserId
    )
    BEGIN
        UPDATE Chat.ChatParticipants
        SET LeftAt = NULL,
            Role = @Role
        WHERE ChatRoomId = @ChatRoomId AND UserId = @UserId;

        SELECT ChatParticipantId, ChatRoomId, UserId, Role, JoinedAt, LeftAt
        FROM Chat.ChatParticipants
        WHERE ChatRoomId = @ChatRoomId AND UserId = @UserId;
        RETURN;
    END

    DECLARE @ChatParticipantId UNIQUEIDENTIFIER = NEWID();

    INSERT INTO Chat.ChatParticipants (ChatParticipantId, ChatRoomId, UserId, Role, JoinedAt)
    VALUES (@ChatParticipantId, @ChatRoomId, @UserId, @Role, SYSUTCDATETIME());

    SELECT ChatParticipantId, ChatRoomId, UserId, Role, JoinedAt, LeftAt
    FROM Chat.ChatParticipants
    WHERE ChatParticipantId = @ChatParticipantId;
END;
GO
/****** Object:  StoredProcedure [Chat].[usp_CloseChatRoom]    Script Date: 15-02-2026 20:06:59 ******/
SET ANSI_NULLS ON
GO
SET QUOTED_IDENTIFIER ON
GO

-- 5. Close Chat Room
CREATE   PROCEDURE [Chat].[usp_CloseChatRoom]
    @ChatRoomId UNIQUEIDENTIFIER
AS
BEGIN
    SET NOCOUNT ON;

    UPDATE Chat.ChatRooms
    SET Status = 'closed',
        ClosedAt = SYSUTCDATETIME(),
        UpdatedAt = SYSUTCDATETIME()
    WHERE ChatRoomId = @ChatRoomId
      AND Status = 'active';
END;
GO
/****** Object:  StoredProcedure [Chat].[usp_ConfirmResolution]    Script Date: 15-02-2026 20:06:59 ******/
SET ANSI_NULLS ON
GO
SET QUOTED_IDENTIFIER ON
GO

-- =====================================================
-- Chat.usp_ConfirmResolution
-- Confirms the proposed resolution (closes the session)
-- =====================================================
CREATE   PROCEDURE [Chat].[usp_ConfirmResolution]
  @ChatRoomId UNIQUEIDENTIFIER,
  @UserId     NVARCHAR(255)
AS
BEGIN
  SET NOCOUNT ON;

  DECLARE @Now DATETIME2 = SYSUTCDATETIME();

  -- Update the issue to confirmed
  UPDATE Chat.ChatIssues
  SET Status = 'confirmed',
      ConfirmedAt = @Now
  WHERE ChatRoomId = @ChatRoomId
    AND Status = 'resolution_proposed';

  IF @@ROWCOUNT = 0
  BEGIN
    RAISERROR('No resolution pending confirmation for this chat room', 16, 1);
    RETURN;
  END

  -- Update room status to resolved and close it
  UPDATE Chat.ChatRooms
  SET Status = 'resolved',
      ClosedAt = @Now,
      UpdatedAt = @Now
  WHERE ChatRoomId = @ChatRoomId;

  -- Return the confirmed issue
  SELECT TOP 1 *
  FROM Chat.ChatIssues
  WHERE ChatRoomId = @ChatRoomId
    AND Status = 'confirmed'
  ORDER BY ConfirmedAt DESC;
END
GO
/****** Object:  StoredProcedure [Chat].[usp_CreateChatRoom]    Script Date: 15-02-2026 20:06:59 ******/
SET ANSI_NULLS ON
GO
SET QUOTED_IDENTIFIER ON
GO


-- 1. Create Chat Room
CREATE   PROCEDURE [Chat].[usp_CreateChatRoom]
    @OrderId UNIQUEIDENTIFIER
AS
BEGIN
    SET NOCOUNT ON;

    DECLARE @ChatRoomId UNIQUEIDENTIFIER = NEWID();
    DECLARE @Now DATETIME2(7) = SYSUTCDATETIME();

    INSERT INTO Chat.ChatRooms (ChatRoomId, OrderId, Status, CreatedAt, UpdatedAt)
    VALUES (@ChatRoomId, @OrderId, 'active', @Now, @Now);

    SELECT ChatRoomId, OrderId, Status, CreatedAt, UpdatedAt, ClosedAt
    FROM Chat.ChatRooms
    WHERE ChatRoomId = @ChatRoomId;
END;
GO
/****** Object:  StoredProcedure [Chat].[usp_ForceCloseChatRoom]    Script Date: 15-02-2026 20:06:59 ******/
SET ANSI_NULLS ON
GO
SET QUOTED_IDENTIFIER ON
GO

-- =====================================================
-- Chat.usp_ForceCloseChatRoom
-- Admin/support force-closes the room and any open issue
-- =====================================================
CREATE   PROCEDURE [Chat].[usp_ForceCloseChatRoom]
  @ChatRoomId UNIQUEIDENTIFIER,
  @UserId     NVARCHAR(255),
  @UserRole   NVARCHAR(20),
  @Remarks    NVARCHAR(MAX) = NULL
AS
BEGIN
  SET NOCOUNT ON;

  DECLARE @Now DATETIME2 = SYSUTCDATETIME();

  -- Force-close any open/proposed issue
  UPDATE Chat.ChatIssues
  SET Status = 'force_closed',
      ResolvedByUserId = @UserId,
      ResolvedByRole = @UserRole,
      ResolutionRemarks = @Remarks,
      ResolvedAt = @Now
  WHERE ChatRoomId = @ChatRoomId
    AND Status IN ('open', 'resolution_proposed');

  -- Close the room
  UPDATE Chat.ChatRooms
  SET Status = 'closed',
      ClosedAt = @Now,
      UpdatedAt = @Now
  WHERE ChatRoomId = @ChatRoomId;

  IF @@ROWCOUNT = 0
  BEGIN
    RAISERROR('Chat room not found', 16, 1);
    RETURN;
  END
END
GO
/****** Object:  StoredProcedure [Chat].[usp_GetActiveChatRoomsForUser]    Script Date: 15-02-2026 20:06:59 ******/
SET ANSI_NULLS ON
GO
SET QUOTED_IDENTIFIER ON
GO

-- 4. Get Active Chat Rooms for User (multi-recordset)
CREATE   PROCEDURE [Chat].[usp_GetActiveChatRoomsForUser]
    @UserId NVARCHAR(255)
AS
BEGIN
    SET NOCOUNT ON;

    -- Recordset 1: Rooms with unread count
    SELECT
        r.ChatRoomId, r.OrderId, r.Status, r.CreatedAt, r.UpdatedAt, r.ClosedAt,
        ISNULL(
            (SELECT COUNT(*)
             FROM Chat.ChatMessages m
             WHERE m.ChatRoomId = r.ChatRoomId
               AND m.SenderId != @UserId
               AND m.IsDeleted = 0
               AND m.CreatedAt > ISNULL(
                   (SELECT rr.ReadAt
                    FROM Chat.ChatReadReceipts rr
                    WHERE rr.ChatRoomId = r.ChatRoomId AND rr.UserId = @UserId),
                   '1900-01-01'
               )
            ), 0
        ) AS unreadCount
    FROM Chat.ChatRooms r
    INNER JOIN Chat.ChatParticipants p ON p.ChatRoomId = r.ChatRoomId
    WHERE p.UserId = @UserId
      AND p.LeftAt IS NULL
      AND r.Status = 'active';

    -- Recordset 2: All participants for those rooms
    SELECT cp.ChatParticipantId, cp.ChatRoomId, cp.UserId, cp.Role, cp.JoinedAt, cp.LeftAt
    FROM Chat.ChatParticipants cp
    INNER JOIN Chat.ChatRooms r ON r.ChatRoomId = cp.ChatRoomId
    INNER JOIN Chat.ChatParticipants p ON p.ChatRoomId = r.ChatRoomId
    WHERE p.UserId = @UserId
      AND p.LeftAt IS NULL
      AND r.Status = 'active'
      AND cp.LeftAt IS NULL;

    -- Recordset 3: Last message per room
    SELECT m.ChatMessageId, m.ChatRoomId, m.SenderId, m.SenderRole, m.MessageType, m.Content, m.CreatedAt, m.IsDeleted
    FROM Chat.ChatMessages m
    INNER JOIN (
        SELECT ChatRoomId, MAX(CreatedAt) AS MaxCreatedAt
        FROM Chat.ChatMessages
        WHERE IsDeleted = 0
        GROUP BY ChatRoomId
    ) latest ON m.ChatRoomId = latest.ChatRoomId AND m.CreatedAt = latest.MaxCreatedAt
    INNER JOIN Chat.ChatParticipants p ON p.ChatRoomId = m.ChatRoomId
    WHERE p.UserId = @UserId
      AND p.LeftAt IS NULL
      AND m.IsDeleted = 0;
END;
GO
/****** Object:  StoredProcedure [Chat].[usp_GetActiveIssue]    Script Date: 15-02-2026 20:06:59 ******/
SET ANSI_NULLS ON
GO
SET QUOTED_IDENTIFIER ON
GO

-- =====================================================
-- Chat.usp_GetActiveIssue
-- Returns the current open/resolution_proposed issue
-- =====================================================
CREATE   PROCEDURE [Chat].[usp_GetActiveIssue]
  @ChatRoomId UNIQUEIDENTIFIER
AS
BEGIN
  SET NOCOUNT ON;

  SELECT TOP 1 *
  FROM Chat.ChatIssues
  WHERE ChatRoomId = @ChatRoomId
    AND Status IN ('open', 'resolution_proposed')
  ORDER BY CreatedAt DESC;
END
GO
/****** Object:  StoredProcedure [Chat].[usp_GetChatMessages]    Script Date: 15-02-2026 20:06:59 ******/
SET ANSI_NULLS ON
GO
SET QUOTED_IDENTIFIER ON
GO

-- 10. Get Chat Messages (cursor-based pagination)
CREATE   PROCEDURE [Chat].[usp_GetChatMessages]
    @ChatRoomId      UNIQUEIDENTIFIER,
    @Limit           INT = 50,
    @BeforeMessageId UNIQUEIDENTIFIER = NULL
AS
BEGIN
    SET NOCOUNT ON;

    DECLARE @BeforeDate DATETIME2(7);

    IF @BeforeMessageId IS NOT NULL
    BEGIN
        SELECT @BeforeDate = CreatedAt
        FROM Chat.ChatMessages
        WHERE ChatMessageId = @BeforeMessageId;
    END

    SELECT TOP (@Limit)
        ChatMessageId, ChatRoomId, SenderId, SenderRole, MessageType, Content, CreatedAt, IsDeleted
    FROM Chat.ChatMessages
    WHERE ChatRoomId = @ChatRoomId
      AND IsDeleted = 0
      AND (@BeforeDate IS NULL OR CreatedAt < @BeforeDate)
    ORDER BY CreatedAt DESC;
END;
GO
/****** Object:  StoredProcedure [Chat].[usp_GetChatParticipants]    Script Date: 15-02-2026 20:06:59 ******/
SET ANSI_NULLS ON
GO
SET QUOTED_IDENTIFIER ON
GO

-- 7. Get Chat Participants
CREATE   PROCEDURE [Chat].[usp_GetChatParticipants]
    @ChatRoomId UNIQUEIDENTIFIER
AS
BEGIN
    SET NOCOUNT ON;

    SELECT ChatParticipantId, ChatRoomId, UserId, Role, JoinedAt, LeftAt
    FROM Chat.ChatParticipants
    WHERE ChatRoomId = @ChatRoomId
      AND LeftAt IS NULL;
END;
GO
/****** Object:  StoredProcedure [Chat].[usp_GetChatRoomById]    Script Date: 15-02-2026 20:06:59 ******/
SET ANSI_NULLS ON
GO
SET QUOTED_IDENTIFIER ON
GO

-- 3. Get Chat Room by Id
CREATE   PROCEDURE [Chat].[usp_GetChatRoomById]
    @ChatRoomId UNIQUEIDENTIFIER
AS
BEGIN
    SET NOCOUNT ON;

    SELECT ChatRoomId, OrderId, Status, CreatedAt, UpdatedAt, ClosedAt
    FROM Chat.ChatRooms
    WHERE ChatRoomId = @ChatRoomId;
END;
GO
/****** Object:  StoredProcedure [Chat].[usp_GetChatRoomByOrderId]    Script Date: 15-02-2026 20:06:59 ******/
SET ANSI_NULLS ON
GO
SET QUOTED_IDENTIFIER ON
GO

-- 2. Get Chat Room by OrderId
CREATE   PROCEDURE [Chat].[usp_GetChatRoomByOrderId]
    @OrderId UNIQUEIDENTIFIER
AS
BEGIN
    SET NOCOUNT ON;

    SELECT ChatRoomId, OrderId, Status, CreatedAt, UpdatedAt, ClosedAt
    FROM Chat.ChatRooms
    WHERE OrderId = @OrderId;
END;
GO
/****** Object:  StoredProcedure [Chat].[usp_GetIssueHistory]    Script Date: 15-02-2026 20:06:59 ******/
SET ANSI_NULLS ON
GO
SET QUOTED_IDENTIFIER ON
GO
-- =====================================================
-- Chat.usp_GetIssueHistory
-- Returns all issues for a chat room ordered by creation
-- =====================================================
CREATE   PROCEDURE [Chat].[usp_GetIssueHistory]
  @ChatRoomId UNIQUEIDENTIFIER
AS
BEGIN
  SET NOCOUNT ON;

  SELECT *
  FROM Chat.ChatIssues
  WHERE ChatRoomId = @ChatRoomId
  ORDER BY CreatedAt DESC;
END
GO
/****** Object:  StoredProcedure [Chat].[usp_GetUnreadCount]    Script Date: 15-02-2026 20:06:59 ******/
SET ANSI_NULLS ON
GO
SET QUOTED_IDENTIFIER ON
GO

-- 12. Get Unread Count
CREATE   PROCEDURE [Chat].[usp_GetUnreadCount]
    @ChatRoomId UNIQUEIDENTIFIER,
    @UserId     NVARCHAR(255)
AS
BEGIN
    SET NOCOUNT ON;

    DECLARE @LastReadAt DATETIME2(7);

    SELECT @LastReadAt = ReadAt
    FROM Chat.ChatReadReceipts
    WHERE ChatRoomId = @ChatRoomId AND UserId = @UserId;

    SELECT COUNT(*) AS UnreadCount
    FROM Chat.ChatMessages
    WHERE ChatRoomId = @ChatRoomId
      AND SenderId != @UserId
      AND IsDeleted = 0
      AND CreatedAt > ISNULL(@LastReadAt, '1900-01-01');
END;
GO
/****** Object:  StoredProcedure [Chat].[usp_GetUserChatRoomIds]    Script Date: 15-02-2026 20:06:59 ******/
SET ANSI_NULLS ON
GO
SET QUOTED_IDENTIFIER ON
GO

-- 2. Chat.usp_GetUserChatRoomIds
-- Returns all chat room IDs where the user is a participant
CREATE PROCEDURE [Chat].[usp_GetUserChatRoomIds]
  @UserId NVARCHAR(255)
AS
BEGIN
  SET NOCOUNT ON;

  SELECT cp.ChatRoomId
  FROM Chat.ChatParticipants cp
  INNER JOIN Chat.ChatRooms cr ON cp.ChatRoomId = cr.ChatRoomId
  WHERE cp.UserId = @UserId
    AND cp.LeftAt IS NULL
    AND cr.Status NOT IN ('closed', 'resolved');
END;
GO
/****** Object:  StoredProcedure [Chat].[usp_IsUserAssociatedWithOrder]    Script Date: 15-02-2026 20:06:59 ******/
SET ANSI_NULLS ON
GO
SET QUOTED_IDENTIFIER ON
GO
-- 1. Chat.usp_IsUserAssociatedWithOrder
-- Checks if a Cognito sub is associated with the order as customer, vendor, or delivery partner
CREATE PROCEDURE [Chat].[usp_IsUserAssociatedWithOrder]
  @OrderId UNIQUEIDENTIFIER,
  @UserId NVARCHAR(255)
AS
BEGIN
  SET NOCOUNT ON;

  DECLARE @IsAssociated BIT = 0;

  -- Check if user is the customer (UserId in Orders matches Cognito sub directly)
  IF EXISTS (SELECT 1 FROM Customer.Orders o (nolock)
  INNER JOIN Customer.Users u (nolock) on u.UserId=o.UserId
  WHERE OrderId = @OrderId AND u.CognitoUserId = @UserId)
    SET @IsAssociated = 1;

  -- Check if user is the vendor (map Cognito sub → VendorId via Vendor entity table)
  IF @IsAssociated = 0
    AND EXISTS (
      SELECT 1
      FROM Customer.Orders o
      INNER JOIN Vendor.Vendors v ON o.VendorId = v.EntityId
      WHERE o.OrderId = @OrderId AND v.[CongnitoId] = @UserId
    )
    SET @IsAssociated = 1;

  SELECT @IsAssociated AS IsAssociated;
END;
GO
/****** Object:  StoredProcedure [Chat].[usp_IsUserChatParticipant]    Script Date: 15-02-2026 20:06:59 ******/
SET ANSI_NULLS ON
GO
SET QUOTED_IDENTIFIER ON
GO

-- 8. Is User a Chat Participant
CREATE   PROCEDURE [Chat].[usp_IsUserChatParticipant]
    @ChatRoomId UNIQUEIDENTIFIER,
    @UserId     NVARCHAR(255)
AS
BEGIN
    SET NOCOUNT ON;

    SELECT CAST(
        CASE WHEN EXISTS (
            SELECT 1 FROM Chat.ChatParticipants
            WHERE ChatRoomId = @ChatRoomId
              AND UserId = @UserId
              AND LeftAt IS NULL
        ) THEN 1 ELSE 0 END
    AS BIT) AS IsParticipant;
END;
GO
/****** Object:  StoredProcedure [Chat].[usp_MarkMessagesRead]    Script Date: 15-02-2026 20:06:59 ******/
SET ANSI_NULLS ON
GO
SET QUOTED_IDENTIFIER ON
GO

-- 11. Mark Messages Read (upsert)
CREATE   PROCEDURE [Chat].[usp_MarkMessagesRead]
    @ChatRoomId    UNIQUEIDENTIFIER,
    @UserId        NVARCHAR(255),
    @LastMessageId UNIQUEIDENTIFIER
AS
BEGIN
    SET NOCOUNT ON;

    MERGE Chat.ChatReadReceipts AS target
    USING (SELECT @ChatRoomId AS ChatRoomId, @UserId AS UserId) AS source
    ON target.ChatRoomId = source.ChatRoomId AND target.UserId = source.UserId
    WHEN MATCHED THEN
        UPDATE SET
            LastReadMessageId = @LastMessageId,
            ReadAt = SYSUTCDATETIME()
    WHEN NOT MATCHED THEN
        INSERT (ChatReadReceiptId, ChatRoomId, UserId, LastReadMessageId, ReadAt)
        VALUES (NEWID(), @ChatRoomId, @UserId, @LastMessageId, SYSUTCDATETIME());
END;
GO
/****** Object:  StoredProcedure [Chat].[usp_RaiseIssue]    Script Date: 15-02-2026 20:06:59 ******/
SET ANSI_NULLS ON
GO
SET QUOTED_IDENTIFIER ON
GO

-- =====================================================
-- CREATE TABLE Chat.ChatIssues
-- =====================================================

--CREATE TABLE Chat.ChatIssues (
--  ChatIssueId       UNIQUEIDENTIFIER NOT NULL DEFAULT NEWID(),
--  ChatRoomId        UNIQUEIDENTIFIER NOT NULL,
--  RaisedByUserId    NVARCHAR(255)    NOT NULL,
--  RaisedByRole      NVARCHAR(20)     NOT NULL,
--  IssueReason       NVARCHAR(20)     NOT NULL,
--  IssueDescription  NVARCHAR(MAX)    NULL,
--  Resolution        NVARCHAR(MAX)    NULL,
--  ResolvedByUserId  NVARCHAR(255)    NULL,
--  ResolvedByRole    NVARCHAR(20)     NULL,
--  ResolutionRemarks NVARCHAR(MAX)    NULL,
--  Status            NVARCHAR(30)     NOT NULL DEFAULT 'open',
--  CreatedAt         DATETIME2        NOT NULL DEFAULT SYSUTCDATETIME(),
--  ResolvedAt        DATETIME2        NULL,
--  ConfirmedAt       DATETIME2        NULL,

--  CONSTRAINT PK_ChatIssues PRIMARY KEY (ChatIssueId),

--  CONSTRAINT FK_ChatIssues_ChatRooms
--    FOREIGN KEY (ChatRoomId) REFERENCES Chat.ChatRooms(ChatRoomId),

--  CONSTRAINT CK_ChatIssues_Status
--    CHECK (Status IN ('open', 'resolution_proposed', 'confirmed', 'force_closed')),

--  CONSTRAINT CK_ChatIssues_IssueReason
--    CHECK (IssueReason IN ('postpone', 'prepone', 'late_delivery', 'cancel')),

--  CONSTRAINT CK_ChatIssues_RaisedByRole
--    CHECK (RaisedByRole IN ('customer', 'vendor', 'delivery_partner', 'support')),

--  CONSTRAINT CK_ChatIssues_ResolvedByRole
--    CHECK (ResolvedByRole IS NULL OR ResolvedByRole IN ('customer', 'vendor', 'delivery_partner', 'support'))
--);

---- Indexes
--CREATE NONCLUSTERED INDEX IX_ChatIssues_ChatRoomId
--  ON Chat.ChatIssues(ChatRoomId);

--CREATE NONCLUSTERED INDEX IX_ChatIssues_ChatRoomId_Status
--  ON Chat.ChatIssues(ChatRoomId, Status)
--  WHERE Status IN ('open', 'resolution_proposed');

--CREATE NONCLUSTERED INDEX IX_ChatIssues_RaisedByUserId
--  ON Chat.ChatIssues(RaisedByUserId);

--GO

-- =====================================================
-- Chat.usp_RaiseIssue
-- Inserts a new issue and updates the chat room
-- =====================================================
CREATE   PROCEDURE [Chat].[usp_RaiseIssue]
  @ChatRoomId       UNIQUEIDENTIFIER,
  @UserId           NVARCHAR(255),
  @UserRole         NVARCHAR(20),
  @IssueReason      NVARCHAR(20),
  @IssueDescription NVARCHAR(MAX) = NULL
AS
BEGIN
  SET NOCOUNT ON;

  -- Check for existing open issue
  IF EXISTS (
    SELECT 1 FROM Chat.ChatIssues
    WHERE ChatRoomId = @ChatRoomId AND Status IN ('open', 'resolution_proposed')
  )
  BEGIN
    RAISERROR('An issue is already open for this chat room', 16, 1);
    RETURN;
  END

  DECLARE @ChatIssueId UNIQUEIDENTIFIER = NEWID();
  DECLARE @Now DATETIME2 = SYSUTCDATETIME();

  -- Insert the issue
  INSERT INTO Chat.ChatIssues (
    ChatIssueId, ChatRoomId, RaisedByUserId, RaisedByRole,
    IssueReason, IssueDescription, Status, CreatedAt
  )
  VALUES (
    @ChatIssueId, @ChatRoomId, @UserId, @UserRole,
    @IssueReason, @IssueDescription, 'open', @Now
  );

  -- Update room with issue info
  UPDATE Chat.ChatRooms
  SET IssueReason = @IssueReason,
      RaisedByUserId = @UserId,
      UpdatedAt = @Now
  WHERE ChatRoomId = @ChatRoomId;

  -- Return the created issue
  SELECT * FROM Chat.ChatIssues
  WHERE ChatIssueId = @ChatIssueId;
END
GO
/****** Object:  StoredProcedure [Chat].[usp_ReopenIssue]    Script Date: 15-02-2026 20:06:59 ******/
SET ANSI_NULLS ON
GO
SET QUOTED_IDENTIFIER ON
GO

-- =====================================================
-- Chat.usp_ReopenIssue
-- Rejects the proposed resolution and reopens the issue
-- =====================================================
CREATE   PROCEDURE [Chat].[usp_ReopenIssue]
  @ChatRoomId UNIQUEIDENTIFIER,
  @Reason     NVARCHAR(MAX)
AS
BEGIN
  SET NOCOUNT ON;

  DECLARE @Now DATETIME2 = SYSUTCDATETIME();

  -- Reopen the issue (clear resolution fields)
  UPDATE Chat.ChatIssues
  SET Status = 'open',
      Resolution = NULL,
      ResolvedByUserId = NULL,
      ResolvedByRole = NULL,
      ResolutionRemarks = NULL,
      ResolvedAt = NULL
  WHERE ChatRoomId = @ChatRoomId
    AND Status = 'resolution_proposed';

  IF @@ROWCOUNT = 0
  BEGIN
    RAISERROR('No resolution pending to reopen for this chat room', 16, 1);
    RETURN;
  END

  -- Update room status back to active
  UPDATE Chat.ChatRooms
  SET Status = 'active',
      UpdatedAt = @Now
  WHERE ChatRoomId = @ChatRoomId;

  -- Return the reopened issue
  SELECT TOP 1 *
  FROM Chat.ChatIssues
  WHERE ChatRoomId = @ChatRoomId
    AND Status = 'open'
  ORDER BY CreatedAt DESC;
END
GO
/****** Object:  StoredProcedure [Chat].[usp_ResolveIssue]    Script Date: 15-02-2026 20:06:59 ******/
SET ANSI_NULLS ON
GO
SET QUOTED_IDENTIFIER ON
GO

-- =====================================================
-- Chat.usp_ResolveIssue
-- Proposes a resolution for an open issue
-- =====================================================
CREATE   PROCEDURE [Chat].[usp_ResolveIssue]
  @ChatRoomId UNIQUEIDENTIFIER,
  @UserId     NVARCHAR(255),
  @UserRole   NVARCHAR(20),
  @Resolution NVARCHAR(MAX),
  @Remarks    NVARCHAR(MAX) = NULL
AS
BEGIN
  SET NOCOUNT ON;

  DECLARE @Now DATETIME2 = SYSUTCDATETIME();

  -- Update the active issue
  UPDATE Chat.ChatIssues
  SET Status = 'resolution_proposed',
      Resolution = @Resolution,
      ResolvedByUserId = @UserId,
      ResolvedByRole = @UserRole,
      ResolutionRemarks = @Remarks,
      ResolvedAt = @Now
  WHERE ChatRoomId = @ChatRoomId
    AND Status = 'open';

  IF @@ROWCOUNT = 0
  BEGIN
    RAISERROR('No open issue found for this chat room', 16, 1);
    RETURN;
  END

  -- Update room status
  UPDATE Chat.ChatRooms
  SET Status = 'resolution_requested',
      UpdatedAt = @Now
  WHERE ChatRoomId = @ChatRoomId;

  -- Return the updated issue
  SELECT TOP 1 *
  FROM Chat.ChatIssues
  WHERE ChatRoomId = @ChatRoomId
    AND Status = 'resolution_proposed'
  ORDER BY ResolvedAt DESC;
END
GO
/****** Object:  StoredProcedure [Chat].[usp_SaveChatMessage]    Script Date: 15-02-2026 20:06:59 ******/
SET ANSI_NULLS ON
GO
SET QUOTED_IDENTIFIER ON
GO

-- 9. Save Chat Message
CREATE   PROCEDURE [Chat].[usp_SaveChatMessage]
    @ChatRoomId  UNIQUEIDENTIFIER,
    @SenderId    NVARCHAR(255),
    @SenderRole  NVARCHAR(20),
    @MessageType NVARCHAR(10),
    @Content     NVARCHAR(MAX)
AS
BEGIN
    SET NOCOUNT ON;

    DECLARE @ChatMessageId UNIQUEIDENTIFIER = NEWID();
    DECLARE @Now DATETIME2(7) = SYSUTCDATETIME();

    INSERT INTO Chat.ChatMessages (ChatMessageId, ChatRoomId, SenderId, SenderRole, MessageType, Content, CreatedAt)
    VALUES (@ChatMessageId, @ChatRoomId, @SenderId, @SenderRole, @MessageType, @Content, @Now);

    -- Update room's UpdatedAt
    UPDATE Chat.ChatRooms
    SET UpdatedAt = @Now
    WHERE ChatRoomId = @ChatRoomId;

    SELECT ChatMessageId, ChatRoomId, SenderId, SenderRole, MessageType, Content, CreatedAt, IsDeleted
    FROM Chat.ChatMessages
    WHERE ChatMessageId = @ChatMessageId;
END;
GO
/****** Object:  StoredProcedure [Customer].[usp_AddExploreContent]    Script Date: 15-02-2026 20:06:59 ******/
SET ANSI_NULLS ON
GO
SET QUOTED_IDENTIFIER ON
GO

CREATE PROCEDURE [Customer].[usp_AddExploreContent]
    @ContentType NVARCHAR(30),
    @Title NVARCHAR(200),
    @Subtitle NVARCHAR(300) = NULL,
    @Description NVARCHAR(1000) = NULL,
    @ImageUrl NVARCHAR(500) = NULL,
    @BadgeText NVARCHAR(50) = NULL,
    @BadgeColor NVARCHAR(20) = NULL,
    @PriceFrom DECIMAL(10,2) = NULL,
    @PriceTo DECIMAL(10,2) = NULL,
    @Currency NVARCHAR(10) = 'INR',
    @DeliveryTime NVARCHAR(50) = NULL,
    @DeliveryBy DATETIME2(7) = NULL,
    @ButtonText NVARCHAR(50) = NULL,
    @ButtonAction NVARCHAR(MAX) = NULL,
    @DisplayOrder INT = 100,
    @ValidFrom DATETIME2(7) = NULL,
    @ValidUntil DATETIME2(7) = NULL,
    @IsFeatured BIT = 0,
    @TargetAudience NVARCHAR(100) = NULL,
    @CategoryId UNIQUEIDENTIFIER = NULL,
    @SubCategoryId UNIQUEIDENTIFIER = NULL,
    @VendorId UNIQUEIDENTIFIER = NULL,
    @PartnerId UNIQUEIDENTIFIER = NULL,
    @ProductId UNIQUEIDENTIFIER = NULL,
    @MoodId UNIQUEIDENTIFIER = NULL,
    @NeedId UNIQUEIDENTIFIER = NULL,
    @PublishedBy NVARCHAR(20),
    @PublishedByUserId UNIQUEIDENTIFIER = NULL,
    @PublishedByVendorId UNIQUEIDENTIFIER = NULL,
    @Metadata NVARCHAR(MAX) = NULL,
    @Tags NVARCHAR(500) = NULL,
    @ContentId UNIQUEIDENTIFIER OUTPUT
AS
BEGIN
    SET NOCOUNT ON;
    
    BEGIN TRY
        BEGIN TRANSACTION;
        
        -- Generate new ContentId
        SET @ContentId = NEWID();
        
        -- Determine approval status based on publisher
        DECLARE @ApprovalStatus NVARCHAR(20);
        SET @ApprovalStatus = CASE 
            WHEN @PublishedBy = 'LLM' THEN 'AUTO_APPROVED'
            WHEN @PublishedBy = 'ADMIN' THEN 'AUTO_APPROVED'
            WHEN @PublishedBy = 'SYSTEM' THEN 'AUTO_APPROVED'
            WHEN @PublishedBy = 'VENDOR' THEN 'PENDING'
            ELSE 'PENDING'
        END;
        
        -- Insert explore content
        INSERT INTO [Customer].[ExploreContent] (
            ContentId,
            ContentType,
            Title,
            Subtitle,
            Description,
            ImageUrl,
            BadgeText,
            BadgeColor,
            PriceFrom,
            PriceTo,
            Currency,
            DeliveryTime,
            DeliveryBy,
            ButtonText,
            ButtonAction,
            DisplayOrder,
            ValidFrom,
            ValidUntil,
            IsActive,
            IsFeatured,
            TargetAudience,
            CategoryId,
            SubCategoryId,
            VendorId,
            PartnerId,
            ProductId,
            MoodId,
            NeedId,
            PublishedBy,
            PublishedByUserId,
            PublishedByVendorId,
            ApprovalStatus,
            Metadata,
            Tags
        )
        VALUES (
            @ContentId,
            @ContentType,
            @Title,
            @Subtitle,
            @Description,
            @ImageUrl,
            @BadgeText,
            @BadgeColor,
            @PriceFrom,
            @PriceTo,
            @Currency,
            @DeliveryTime,
            @DeliveryBy,
            @ButtonText,
            @ButtonAction,
            @DisplayOrder,
            @ValidFrom,
            @ValidUntil,
            1,
            @IsFeatured,
            @TargetAudience,
            @CategoryId,
            @SubCategoryId,
            @VendorId,
            @PartnerId,
            @ProductId,
            @MoodId,
            @NeedId,
            @PublishedBy,
            @PublishedByUserId,
            @PublishedByVendorId,
            @ApprovalStatus,
            @Metadata,
            @Tags
        );
        
        COMMIT TRANSACTION;
        
        -- Return the created content
        SELECT * FROM [Customer].[ExploreContent]
        WHERE ContentId = @ContentId;
        
    END TRY
    BEGIN CATCH
        IF @@TRANCOUNT > 0
            ROLLBACK TRANSACTION;
            
        THROW;
    END CATCH
END
GO
/****** Object:  StoredProcedure [Customer].[usp_AddUserAddress]    Script Date: 15-02-2026 20:06:59 ******/
SET ANSI_NULLS ON
GO
SET QUOTED_IDENTIFIER ON
GO

CREATE PROCEDURE [Customer].[usp_AddUserAddress]
    @UserId UNIQUEIDENTIFIER,
    @Address NVARCHAR(500),
    @AddressType NVARCHAR(25) = 'HOME',
    @AddressLine1 NVARCHAR(200) = NULL,
    @AddressLine2 NVARCHAR(200) = NULL,
    @City NVARCHAR(100) = NULL,
    @State NVARCHAR(100) = NULL,
    @Country NVARCHAR(100) = NULL,
    @PostalCode NVARCHAR(20) = NULL,
    @Latitude DECIMAL(20,16) = NULL,
    @Longitude DECIMAL(20,16) = NULL,
    @IsDefault BIT = 0,
    @AddressId UNIQUEIDENTIFIER OUTPUT
AS
BEGIN
    SET NOCOUNT ON;
    
    BEGIN TRY
        BEGIN TRANSACTION;
        
        -- If this is set as default, unset other default addresses
        IF @IsDefault = 1
        BEGIN
            UPDATE [Customer].[UserAddress]
            SET IsDefault = 0,
                ModifiedDate = SYSDATETIME()
            WHERE UserId = @UserId AND IsDefault = 1;
        END
        
        -- Generate new AddressId
        SET @AddressId = NEWID();
        
        -- Insert new address
        INSERT INTO [Customer].[UserAddress] (
            AddressId,
            UserId,
            Address,
            AddressType,
            AddressLine1,
            AddressLine2,
            City,
            State,
            Country,
            PostalCode,
            Latitude,
            Longitude,
            Location,
            IsDefault,
            IsActive
        )
        VALUES (
            @AddressId,
            @UserId,
            @Address,
            @AddressType,
            @AddressLine1,
            @AddressLine2,
            @City,
            @State,
            @Country,
            @PostalCode,
            @Latitude,
            @Longitude,
            CASE 
                WHEN @Latitude IS NOT NULL AND @Longitude IS NOT NULL 
                THEN geography::Point(@Latitude, @Longitude, 4326)
                ELSE NULL 
            END,
            @IsDefault,
            1
        );
        
        COMMIT TRANSACTION;
        
        -- Return the created address
        SELECT * FROM [Customer].[UserAddress]
        WHERE AddressId = @AddressId;
        
    END TRY
    BEGIN CATCH
        IF @@TRANCOUNT > 0
            ROLLBACK TRANSACTION;
            
        THROW;
    END CATCH
END
GO
/****** Object:  StoredProcedure [Customer].[usp_AddUserPreference]    Script Date: 15-02-2026 20:06:59 ******/
SET ANSI_NULLS ON
GO
SET QUOTED_IDENTIFIER ON
GO

CREATE PROCEDURE [Customer].[usp_AddUserPreference]
    @UserId UNIQUEIDENTIFIER,
    @PreferenceKey NVARCHAR(100),
    @PreferenceValue NVARCHAR(500),
    @PreferenceType NVARCHAR(50) = 'OTHER',
    @Priority INT = 100,
    @PreferenceId UNIQUEIDENTIFIER OUTPUT
AS
BEGIN
    SET NOCOUNT ON;
    
    BEGIN TRY
        BEGIN TRANSACTION;
        
        -- Check if preference key already exists
        IF EXISTS (SELECT 1 FROM [Customer].[UserPreferences] 
                   WHERE UserId = @UserId AND PreferenceKey = @PreferenceKey)
        BEGIN
            -- Update existing preference
            UPDATE [Customer].[UserPreferences]
            SET PreferenceValue = @PreferenceValue,
                PreferenceType = @PreferenceType,
                Priority = @Priority,
                IsActive = 1,
                ModifiedDate = SYSDATETIME()
            WHERE UserId = @UserId AND PreferenceKey = @PreferenceKey;
            
            SELECT @PreferenceId = PreferenceId 
            FROM [Customer].[UserPreferences]
            WHERE UserId = @UserId AND PreferenceKey = @PreferenceKey;
        END
        ELSE
        BEGIN
            -- Insert new preference
            SET @PreferenceId = NEWID();
            
            INSERT INTO [Customer].[UserPreferences] (
                PreferenceId,
                UserId,
                PreferenceKey,
                PreferenceValue,
                PreferenceType,
                Priority,
                IsActive
            )
            VALUES (
                @PreferenceId,
                @UserId,
                @PreferenceKey,
                @PreferenceValue,
                @PreferenceType,
                @Priority,
                1
            );
        END
        
        COMMIT TRANSACTION;
        
        -- Return the preference
        SELECT * FROM [Customer].[UserPreferences]
        WHERE PreferenceId = @PreferenceId;
        
    END TRY
    BEGIN CATCH
        IF @@TRANCOUNT > 0
            ROLLBACK TRANSACTION;
            
        THROW;
    END CATCH
END
GO
/****** Object:  StoredProcedure [Customer].[usp_ApproveVendorContent]    Script Date: 15-02-2026 20:06:59 ******/
SET ANSI_NULLS ON
GO
SET QUOTED_IDENTIFIER ON
GO

CREATE PROCEDURE [Customer].[usp_ApproveVendorContent]
    @ContentId UNIQUEIDENTIFIER,
    @ApprovalStatus NVARCHAR(20),
    @ApprovedBy UNIQUEIDENTIFIER
AS
BEGIN
    SET NOCOUNT ON;
    
    BEGIN TRY
        BEGIN TRANSACTION;
        
        UPDATE [Customer].[ExploreContent]
        SET ApprovalStatus = @ApprovalStatus,
            ApprovedBy = @ApprovedBy,
            ApprovedDate = SYSDATETIME(),
            ModifiedDate = SYSDATETIME()
        WHERE ContentId = @ContentId
          AND PublishedBy = 'VENDOR';
        
        IF @@ROWCOUNT = 0
        BEGIN
            THROW 50001, 'Content not found or not submitted by vendor', 1;
        END
        
        COMMIT TRANSACTION;
        
        SELECT * FROM [Customer].[ExploreContent]
        WHERE ContentId = @ContentId;
        
    END TRY
    BEGIN CATCH
        IF @@TRANCOUNT > 0
            ROLLBACK TRANSACTION;
            
        THROW;
    END CATCH
END
GO
/****** Object:  StoredProcedure [Customer].[usp_BulkAddExploreContent]    Script Date: 15-02-2026 20:06:59 ******/
SET ANSI_NULLS ON
GO
SET QUOTED_IDENTIFIER ON
GO

CREATE PROCEDURE [Customer].[usp_BulkAddExploreContent]
    @ContentJson NVARCHAR(MAX),
    @PublishedBy NVARCHAR(20),
    @PublishedByUserId UNIQUEIDENTIFIER = NULL,
    @PublishedByVendorId UNIQUEIDENTIFIER = NULL
AS
BEGIN
    SET NOCOUNT ON;
    
    BEGIN TRY
        BEGIN TRANSACTION;
        
        -- Determine approval status
        DECLARE @ApprovalStatus NVARCHAR(20);
        SET @ApprovalStatus = CASE 
            WHEN @PublishedBy IN ('LLM', 'ADMIN', 'SYSTEM') THEN 'AUTO_APPROVED'
            ELSE 'PENDING'
        END;
        
        -- Parse JSON and insert content
        INSERT INTO [Customer].[ExploreContent] (
            ContentId,
            ContentType,
            Title,
            Subtitle,
            Description,
            ImageUrl,
            BadgeText,
            BadgeColor,
            PriceFrom,
            PriceTo,
            Currency,
            DeliveryTime,
            DeliveryBy,
            ButtonText,
            ButtonAction,
            DisplayOrder,
            ValidFrom,
            ValidUntil,
            IsFeatured,
            TargetAudience,
            CategoryId,
            SubCategoryId,
            VendorId,
            PartnerId,
            ProductId,
            MoodId,
            NeedId,
            PublishedBy,
            PublishedByUserId,
            PublishedByVendorId,
            ApprovalStatus,
            Metadata,
            Tags
        )
        SELECT 
            NEWID(),
            ContentType,
            Title,
            Subtitle,
            Description,
            ImageUrl,
            BadgeText,
            BadgeColor,
            PriceFrom,
            PriceTo,
            ISNULL(Currency, 'INR'),
            DeliveryTime,
            DeliveryBy,
            ButtonText,
            ButtonAction,
            ISNULL(DisplayOrder, 100),
            ValidFrom,
            ValidUntil,
            ISNULL(IsFeatured, 0),
            TargetAudience,
            CategoryId,
            SubCategoryId,
            VendorId,
            PartnerId,
            ProductId,
            MoodId,
            NeedId,
            @PublishedBy,
            @PublishedByUserId,
            @PublishedByVendorId,
            @ApprovalStatus,
            Metadata,
            Tags
        FROM OPENJSON(@ContentJson)
        WITH (
            ContentType NVARCHAR(30) '$.ContentType',
            Title NVARCHAR(200) '$.Title',
            Subtitle NVARCHAR(300) '$.Subtitle',
            Description NVARCHAR(1000) '$.Description',
            ImageUrl NVARCHAR(500) '$.ImageUrl',
            BadgeText NVARCHAR(50) '$.BadgeText',
            BadgeColor NVARCHAR(20) '$.BadgeColor',
            PriceFrom DECIMAL(10,2) '$.PriceFrom',
            PriceTo DECIMAL(10,2) '$.PriceTo',
            Currency NVARCHAR(10) '$.Currency',
            DeliveryTime NVARCHAR(50) '$.DeliveryTime',
            DeliveryBy DATETIME2(7) '$.DeliveryBy',
            ButtonText NVARCHAR(50) '$.ButtonText',
            ButtonAction NVARCHAR(MAX) '$.ButtonAction',
            DisplayOrder INT '$.DisplayOrder',
            ValidFrom DATETIME2(7) '$.ValidFrom',
            ValidUntil DATETIME2(7) '$.ValidUntil',
            IsFeatured BIT '$.IsFeatured',
            TargetAudience NVARCHAR(100) '$.TargetAudience',
            CategoryId UNIQUEIDENTIFIER '$.CategoryId',
            SubCategoryId UNIQUEIDENTIFIER '$.SubCategoryId',
            VendorId UNIQUEIDENTIFIER '$.VendorId',
            PartnerId UNIQUEIDENTIFIER '$.PartnerId',
            ProductId UNIQUEIDENTIFIER '$.ProductId',
            MoodId UNIQUEIDENTIFIER '$.MoodId',
            NeedId UNIQUEIDENTIFIER '$.NeedId',
            Metadata NVARCHAR(MAX) '$.Metadata',
            Tags NVARCHAR(500) '$.Tags'
        );
        
        COMMIT TRANSACTION;
        
        SELECT 
            @@ROWCOUNT AS InsertedCount,
            'Content added successfully' AS Message;
        
    END TRY
    BEGIN CATCH
        IF @@TRANCOUNT > 0
            ROLLBACK TRANSACTION;
            
        THROW;
    END CATCH
END
GO
/****** Object:  StoredProcedure [Customer].[usp_BulkUpsertDashboardContent]    Script Date: 15-02-2026 20:06:59 ******/
SET ANSI_NULLS ON
GO
SET QUOTED_IDENTIFIER ON
GO
 
CREATE   PROCEDURE [Customer].[usp_BulkUpsertDashboardContent]
    @UserId UNIQUEIDENTIFIER,
    @DashboardContentJson NVARCHAR(MAX)
AS
BEGIN
    SET NOCOUNT ON;
    
    BEGIN TRY
        BEGIN TRANSACTION;
        
        -- Parse JSON and insert/update dashboard content
        INSERT INTO [Customer].[DashboardContent]
        (
            ContentId,
            UserId,
            ContentType,
            Title,
            Description,
            ImageUrl,
            ActionType,
            ActionData,
            Priority,
            Tags,
            IsActive,
            ValidFrom,
            ValidUntil,
            CategoryId,
            ProductId,
            VendorId,
            PartnerId,
            Metadata
        )
        SELECT 
            ISNULL(TRY_CAST(ContentId AS UNIQUEIDENTIFIER), NEWID()),
            @UserId,
            ContentType,
            Title,
            Description,
            ImageUrl,
            ActionType,
            ActionData,
            ISNULL(Priority, 100),
            Tags,
            ISNULL(IsActive, 1),
            ISNULL(TRY_CAST(ValidFrom AS DATETIME2), SYSDATETIME()),
            TRY_CAST(ValidUntil AS DATETIME2),
            TRY_CAST(CategoryId AS UNIQUEIDENTIFIER),
            TRY_CAST(ProductId AS UNIQUEIDENTIFIER),
            TRY_CAST(VendorId AS UNIQUEIDENTIFIER),
            TRY_CAST(PartnerId AS UNIQUEIDENTIFIER),
            Metadata
        FROM OPENJSON(@DashboardContentJson)
        WITH (
            ContentId NVARCHAR(50) '$.contentId',
            ContentType NVARCHAR(50) '$.contentType',
            Title NVARCHAR(200) '$.title',
            Description NVARCHAR(1000) '$.description',
            ImageUrl NVARCHAR(500) '$.imageUrl',
            ActionType NVARCHAR(50) '$.actionType',
            ActionData NVARCHAR(MAX) '$.actionData',
            Priority INT '$.priority',
            Tags NVARCHAR(500) '$.tags',
            IsActive BIT '$.isActive',
            ValidFrom NVARCHAR(50) '$.validFrom',
            ValidUntil NVARCHAR(50) '$.validUntil',
            CategoryId NVARCHAR(50) '$.categoryId',
            ProductId NVARCHAR(50) '$.productId',
            VendorId NVARCHAR(50) '$.vendorId',
            PartnerId NVARCHAR(50) '$.partnerId',
            Metadata NVARCHAR(MAX) '$.metadata'
        )
        WHERE ContentType IN (
            'AI_SUGGESTION', 'AI_PICK', 'RECOMMENDATION', 
            'NEWS', 'PROMOTIONAL', 'WEATHER_ALERT', 
            'LIVE_ACTIVITY', 'CURATED_OFFER'
        );
        
        COMMIT TRANSACTION;
        
        SELECT 
            COUNT(*) AS InsertedCount,
            @UserId AS UserId,
            SYSDATETIME() AS ProcessedAt;
            
    END TRY
    BEGIN CATCH
        IF @@TRANCOUNT > 0
            ROLLBACK TRANSACTION;
            
        DECLARE @ErrorMessage NVARCHAR(4000) = ERROR_MESSAGE();
        DECLARE @ErrorSeverity INT = ERROR_SEVERITY();
        DECLARE @ErrorState INT = ERROR_STATE();
        
        RAISERROR(@ErrorMessage, @ErrorSeverity, @ErrorState);
    END CATCH
END
GO
/****** Object:  StoredProcedure [Customer].[usp_DeactivateDashboardContent]    Script Date: 15-02-2026 20:06:59 ******/
SET ANSI_NULLS ON
GO
SET QUOTED_IDENTIFIER ON
GO

CREATE PROCEDURE [Customer].[usp_DeactivateDashboardContent]
    @ContentId UNIQUEIDENTIFIER = NULL,
    @UserId UNIQUEIDENTIFIER = NULL,
    @ContentType NVARCHAR(50) = NULL
AS
BEGIN
    SET NOCOUNT ON;
    
    -- Deactivate specific content or bulk deactivate by type
    UPDATE [Customer].[DashboardContent]
    SET IsActive = 0,
        ModifiedDate = SYSDATETIME()
    WHERE (@ContentId IS NOT NULL AND ContentId = @ContentId)
       OR (@UserId IS NOT NULL AND @ContentType IS NOT NULL AND UserId = @UserId AND ContentType = @ContentType)
       OR (@UserId IS NOT NULL AND @ContentType IS NULL AND UserId = @UserId);
    
    SELECT @@ROWCOUNT AS DeactivatedCount;
END
GO
/****** Object:  StoredProcedure [Customer].[usp_DeleteUserAddress]    Script Date: 15-02-2026 20:06:59 ******/
SET ANSI_NULLS ON
GO
SET QUOTED_IDENTIFIER ON
GO

CREATE PROCEDURE [Customer].[usp_DeleteUserAddress]
    @AddressId UNIQUEIDENTIFIER,
    @UserId UNIQUEIDENTIFIER,
    @HardDelete BIT = 0
AS
BEGIN
    SET NOCOUNT ON;
    
    BEGIN TRY
        BEGIN TRANSACTION;
        
        IF @HardDelete = 1
        BEGIN
            -- Permanently delete
            DELETE FROM [Customer].[UserAddress]
            WHERE AddressId = @AddressId AND UserId = @UserId;
        END
        ELSE
        BEGIN
            -- Soft delete
            UPDATE [Customer].[UserAddress]
            SET IsActive = 0,
                IsDefault = 0,
                ModifiedDate = SYSDATETIME()
            WHERE AddressId = @AddressId AND UserId = @UserId;
        END
        
        IF @@ROWCOUNT = 0
        BEGIN
            THROW 50001, 'Address not found or unauthorized', 1;
        END
        
        COMMIT TRANSACTION;
        
        SELECT 
            @AddressId AS AddressId,
            'Address deleted successfully' AS Message;
        
    END TRY
    BEGIN CATCH
        IF @@TRANCOUNT > 0
            ROLLBACK TRANSACTION;
            
        THROW;
    END CATCH
END
GO
/****** Object:  StoredProcedure [Customer].[usp_DeleteUserPreference]    Script Date: 15-02-2026 20:06:59 ******/
SET ANSI_NULLS ON
GO
SET QUOTED_IDENTIFIER ON
GO

CREATE PROCEDURE [Customer].[usp_DeleteUserPreference]
    @PreferenceId UNIQUEIDENTIFIER = NULL,
    @UserId UNIQUEIDENTIFIER,
    @PreferenceKey NVARCHAR(100) = NULL,
    @HardDelete BIT = 0
AS
BEGIN
    SET NOCOUNT ON;
    
    BEGIN TRY
        BEGIN TRANSACTION;
        
        IF @HardDelete = 1
        BEGIN
            -- Permanently delete
            DELETE FROM [Customer].[UserPreferences]
            WHERE UserId = @UserId
              AND (@PreferenceId IS NULL OR PreferenceId = @PreferenceId)
              AND (@PreferenceKey IS NULL OR PreferenceKey = @PreferenceKey);
        END
        ELSE
        BEGIN
            -- Soft delete
            UPDATE [Customer].[UserPreferences]
            SET IsActive = 0,
                ModifiedDate = SYSDATETIME()
            WHERE UserId = @UserId
              AND (@PreferenceId IS NULL OR PreferenceId = @PreferenceId)
              AND (@PreferenceKey IS NULL OR PreferenceKey = @PreferenceKey);
        END
        
        IF @@ROWCOUNT = 0
        BEGIN
            THROW 50001, 'Preference not found or unauthorized', 1;
        END
        
        COMMIT TRANSACTION;
        
        SELECT 
            @@ROWCOUNT AS DeletedCount,
            'Preference(s) deleted successfully' AS Message;
        
    END TRY
    BEGIN CATCH
        IF @@TRANCOUNT > 0
            ROLLBACK TRANSACTION;
            
        THROW;
    END CATCH
END
GO
/****** Object:  StoredProcedure [Customer].[usp_GetExploreContent]    Script Date: 15-02-2026 20:06:59 ******/
SET ANSI_NULLS ON
GO
SET QUOTED_IDENTIFIER ON
GO

CREATE PROCEDURE [Customer].[usp_GetExploreContent]
    @UserId UNIQUEIDENTIFIER = NULL,
    @ContentType NVARCHAR(30) = NULL,
    @MoodId UNIQUEIDENTIFIER = NULL,
    @NeedId UNIQUEIDENTIFIER = NULL,
    @CategoryId UNIQUEIDENTIFIER = NULL,
    @IncludeVendorContent BIT = 1,
    @MaxResults INT = 50
AS
BEGIN
    SET NOCOUNT ON;
    
    -- Get user location for nearby content
    DECLARE @UserLat DECIMAL(20,16), @UserLong DECIMAL(20,16);
    
    IF @UserId IS NOT NULL
    BEGIN
        SELECT TOP 1 
            @UserLat = Latitude,
            @UserLong = Longitude
        FROM [Customer].[UserAddress]
        WHERE UserId = @UserId AND IsDefault = 1 AND IsActive = 1;
    END
    
    -- Get explore content with personalization
    SELECT TOP (@MaxResults)
        ec.ContentId,
        ec.ContentType,
        ec.Title,
        ec.Subtitle,
        ec.Description,
        ec.ImageUrl,
        ec.BadgeText,
        ec.BadgeColor,
        ec.PriceFrom,
        ec.PriceTo,
        ec.Currency,
        ec.DeliveryTime,
        ec.DeliveryBy,
        ec.ButtonText,
        ec.ButtonAction,
        ec.DisplayOrder,
        ec.IsFeatured,
        ec.Tags,
        ec.ViewCount,
        ec.ClickCount,
        -- Related entities
        c.CategoryName,
        sc.SubCategoryName,
        e.EntityName AS VendorName,
        e.City AS VendorCity,
        e.Latitude AS VendorLat,
        e.Longitude AS VendorLong,
        v.ServiceType,
        v.WorkingHours,
        v.IsAvailable AS VendorIsAvailable,
        pe.EntityName AS PartnerName,
        prod.ProductName,
        mood.MoodName,
        mood.MoodEmoji,
        need.NeedName,
        need.NeedIcon,
        -- Calculate distance if user location available
        CASE 
            WHEN @UserLat IS NOT NULL AND @UserLong IS NOT NULL 
                 AND e.Latitude IS NOT NULL AND e.Longitude IS NOT NULL
            THEN CAST(geography::Point(@UserLat, @UserLong, 4326).STDistance(
                     geography::Point(e.Latitude, e.Longitude, 4326)) / 1000 AS DECIMAL(10,2))
            ELSE NULL
        END AS DistanceKm,
        -- Check if matches user preferences
        CASE 
            WHEN @UserId IS NOT NULL AND EXISTS (
                SELECT 1 FROM [Customer].[UserPreferences] up
                WHERE up.UserId = @UserId 
                  AND up.IsActive = 1
                  AND (ec.Tags LIKE '%' + up.PreferenceValue + '%' 
                       OR c.CategoryName LIKE '%' + up.PreferenceValue + '%'
                       OR ec.Title LIKE '%' + up.PreferenceValue + '%')
            )
            THEN 1
            ELSE 0
        END AS MatchesPreferences,
        -- Check if user has interacted before
        CASE 
            WHEN @UserId IS NOT NULL AND EXISTS (
                SELECT 1 FROM [Customer].[UserExploreInteractions]
                WHERE UserId = @UserId AND ContentId = ec.ContentId
            )
            THEN 1
            ELSE 0
        END AS HasInteracted
    FROM [Customer].[ExploreContent] ec
    LEFT JOIN [Audit].[Category] c ON ec.CategoryId = c.CategoryId
    LEFT JOIN [Audit].[SubCategory] sc ON ec.SubCategoryId = sc.SubCategoryId
    LEFT JOIN [Vendor].[Vendors] v ON ec.VendorId = v.VendorId
    LEFT JOIN [Vendor].[Entity] e ON v.EntityId = e.EntityId
    LEFT JOIN [Partner].[Partners] part ON ec.PartnerId = part.PartnerId
    LEFT JOIN [Vendor].[Entity] pe ON part.EntityId = pe.EntityId
    LEFT JOIN [Audit].[Product] prod ON ec.ProductId = prod.ProductId
    LEFT JOIN [Customer].[ExploreMoods] mood ON ec.MoodId = mood.MoodId
    LEFT JOIN [Customer].[ExploreNeeds] need ON ec.NeedId = need.NeedId
    WHERE ec.IsActive = 1
        AND ec.ApprovalStatus IN ('APPROVED', 'AUTO_APPROVED')
        AND (ec.ValidFrom IS NULL OR ec.ValidFrom <= GETDATE())
        AND (ec.ValidUntil IS NULL OR ec.ValidUntil >= GETDATE())
        AND (@ContentType IS NULL OR ec.ContentType = @ContentType)
        AND (@MoodId IS NULL OR ec.MoodId = @MoodId)
        AND (@NeedId IS NULL OR ec.NeedId = @NeedId)
        AND (@CategoryId IS NULL OR ec.CategoryId = @CategoryId)
        AND (@IncludeVendorContent = 1 OR ec.PublishedBy != 'VENDOR')
    ORDER BY 
        -- Prioritize personalized content
        CASE 
            WHEN @UserId IS NOT NULL AND EXISTS (
                SELECT 1 FROM [Customer].[UserPreferences] up
                WHERE up.UserId = @UserId 
                  AND up.IsActive = 1
                  AND (ec.Tags LIKE '%' + up.PreferenceValue + '%' 
                       OR c.CategoryName LIKE '%' + up.PreferenceValue + '%')
            )
            THEN 0
            ELSE 1
        END,
        ec.IsFeatured DESC,
        ec.DisplayOrder ASC,
        ec.ViewCount DESC,
        ec.CreatedDate DESC;
END
GO
/****** Object:  StoredProcedure [Customer].[usp_GetExploreSections]    Script Date: 15-02-2026 20:06:59 ******/
SET ANSI_NULLS ON
GO
SET QUOTED_IDENTIFIER ON
GO

CREATE PROCEDURE [Customer].[usp_GetExploreSections]
    @UserId UNIQUEIDENTIFIER = NULL
AS
BEGIN
    SET NOCOUNT ON;
    
    -- Result Set 1: Moods
    SELECT 
        MoodId,
        MoodName,
        MoodEmoji,
        MoodColor,
        DisplayOrder,
        (SELECT COUNT(*) FROM [Customer].[ExploreContent] 
         WHERE MoodId = m.MoodId 
           AND IsActive = 1 
           AND ApprovalStatus IN ('APPROVED', 'AUTO_APPROVED')) AS ContentCount
    FROM [Customer].[ExploreMoods] m
    WHERE IsActive = 1
    ORDER BY DisplayOrder, MoodName;
    
    -- Result Set 2: Needs
    SELECT 
        NeedId,
        NeedName,
        NeedIcon,
        NeedColor,
        DisplayOrder,
        (SELECT COUNT(*) FROM [Customer].[ExploreContent] 
         WHERE NeedId = n.NeedId 
           AND IsActive = 1 
           AND ApprovalStatus IN ('APPROVED', 'AUTO_APPROVED')) AS ContentCount
    FROM [Customer].[ExploreNeeds] n
    WHERE IsActive = 1
    ORDER BY DisplayOrder, NeedName;
    
    -- Result Set 3: Categories with active content
    SELECT 
        c.CategoryId,
        c.CategoryName,
        c.RiskLevel,
        (SELECT COUNT(*) FROM [Customer].[ExploreContent] 
         WHERE CategoryId = c.CategoryId 
           AND IsActive = 1 
           AND ApprovalStatus IN ('APPROVED', 'AUTO_APPROVED')) AS ContentCount,
        (SELECT MIN(ec.PriceFrom) FROM [Customer].[ExploreContent] ec
         WHERE ec.CategoryId = c.CategoryId 
           AND ec.IsActive = 1 
           AND ec.PriceFrom IS NOT NULL) AS MinPrice,
        (SELECT TOP 1 ImageUrl FROM [Customer].[ExploreContent]
         WHERE CategoryId = c.CategoryId 
           AND IsActive = 1 
           AND ImageUrl IS NOT NULL
         ORDER BY DisplayOrder) AS CategoryImage
    FROM [Audit].[Category] c
    WHERE c.IsBlocked = 0
      AND EXISTS (SELECT 1 FROM [Customer].[ExploreContent] 
                  WHERE CategoryId = c.CategoryId 
                    AND IsActive = 1 
                    AND ApprovalStatus IN ('APPROVED', 'AUTO_APPROVED'))
    ORDER BY c.CategoryName;
    
    -- Result Set 4: User's recently interacted content (if UserId provided)
    IF @UserId IS NOT NULL
    BEGIN
        SELECT TOP 10
            ec.ContentId,
            ec.Title,
            ec.ImageUrl,
            ec.ContentType,
            uei.InteractionType,
            uei.InteractionDate
        FROM [Customer].[UserExploreInteractions] uei
        INNER JOIN [Customer].[ExploreContent] ec ON uei.ContentId = ec.ContentId
        WHERE uei.UserId = @UserId
          AND ec.IsActive = 1
        ORDER BY uei.InteractionDate DESC;
    END
END
GO
/****** Object:  StoredProcedure [Customer].[usp_GetIdByCognitoId]    Script Date: 15-02-2026 20:06:59 ******/
SET ANSI_NULLS ON
GO
SET QUOTED_IDENTIFIER ON
GO
CREATE   PROCEDURE [Customer].[usp_GetIdByCognitoId]
   @CognitoUserId Varchar(100), @UserType nvarchar(30) NULL ,@BuddyId Varchar(100)
AS
BEGIN
    
	IF @@NESTLEVEL> 1
		RETURN;
	
	DECLARE @maptable NVARCHAR(100),@sql NVARCHAR(500),@Result nvarchar(100),
	@mappedColumn NVARCHAR(50), @conditionColumn NVARCHAR(50), @UserId Varchar(100);

	SELECT 
		@maptable=UserTable ,
		@mappedColumn = [MappedColumn],
		@conditionColumn = [ConditionColumn]
	FROM Audit.UserTypes WHERE UserType=@UserType

	SET @sql= 'SELECT ' + @mappedColumn + ' AS MappedValue FROM ' + @maptable+ ' WHERE ' + @conditionColumn +'='+''''+ @UserId+'''';
	
	EXEC sp_executesql @sql, 
    N'@UserId NVARCHAR(100), @Result NVARCHAR(100) OUTPUT', 
    @UserId = @CognitoUserId, 
    @Result = @Result OUTPUT;

	print @sql; 

	IF @Result IS NOT NULL AND @UserType IS NOT NULL
	BEGIN
		SELECT Cast(@Result AS varchar(100)) AS BuddyId;
	END
	ELSE IF EXISTS (SELECT 1 FROM Vendor.Vendors WHERE CongnitoId=@CognitoUserId
	 AND VendorId=@BuddyId
	)
	BEGIN
		SELECT TOP 1 VendorId AS BuddyId  FROM Vendor.Vendors 
		WHERE CongnitoId=@CognitoUserId AND VendorId=@BuddyId
		ORDER BY 1 DESC;
	END
	ELSE IF EXISTS (SELECT 1 FROM Customer.Users WHERE CognitoUserId=@CognitoUserId
		AND UserId= @BuddyId
	)
	BEGIN
		SELECT TOP 1 UserId AS BuddyId FROM Customer.Users 
		WHERE CognitoUserId=@CognitoUserId AND UserId=@BuddyId
		ORDER BY 1 DESC;
	END
	ELSE IF EXISTS (SELECT 1 FROM Partner.Partners WHERE CongnitoId=@CognitoUserId
		AND PartnerId=@BuddyId
	)
	BEGIN
		SELECT TOP 1 PartnerId AS BuddyId FROM Partner.Partners 
		WHERE CongnitoId=@CognitoUserId AND PartnerId=@BuddyId
		ORDER BY 1 DESC;
	END
END
--GO

GO
/****** Object:  StoredProcedure [Customer].[usp_GetOrdersByUser]    Script Date: 15-02-2026 20:06:59 ******/
SET ANSI_NULLS ON
GO
SET QUOTED_IDENTIFIER ON
GO
CREATE PROCEDURE [Customer].[usp_GetOrdersByUser]
    @OrderId UNIQUEIDENTIFIER,
    @UserId UNIQUEIDENTIFIER
AS
BEGIN
    SET NOCOUNT ON;

    SELECT
        OrderId,
        OrderName,
        ProductId,
        PartnerId,
        VendorId,
        UserId,
        PaymentId,
        OrderStatus,
        RiskLevel,
        IsBlocked,
        CreatedDate,
        ModifiedDate,
        RowStamp
    FROM [Customer].[Orders]
    WHERE OrderId = @OrderId
      AND UserId = @UserId;
END
GO
/****** Object:  StoredProcedure [Customer].[usp_GetOrdersByVendor]    Script Date: 15-02-2026 20:06:59 ******/
SET ANSI_NULLS ON
GO
SET QUOTED_IDENTIFIER ON
GO

CREATE PROCEDURE [Customer].[usp_GetOrdersByVendor]
    @OrderId UNIQUEIDENTIFIER,
    @VendorId UNIQUEIDENTIFIER
AS
BEGIN
    SET NOCOUNT ON;

    SELECT
        OrderId,
        OrderName,
        ProductId,
        PartnerId,
        VendorId,
        UserId,
        PaymentId,
        OrderStatus,
        RiskLevel,
        IsBlocked,
        CreatedDate,
        ModifiedDate,
        RowStamp
    FROM [Customer].[Orders]
    WHERE OrderId = @OrderId
      AND VendorId = @VendorId;
END
GO
/****** Object:  StoredProcedure [Customer].[usp_GetUserDashboard]    Script Date: 15-02-2026 20:06:59 ******/
SET ANSI_NULLS ON
GO
SET QUOTED_IDENTIFIER ON
GO

CREATE PROCEDURE [Customer].[usp_GetUserDashboard]
    @UserId UNIQUEIDENTIFIER
AS
BEGIN
    SET NOCOUNT ON;

    -- Result Set 1: User Profile Summary
    SELECT 
        u.UserId,
        u.CognitoUserId,
        u.Phone,
        u.Email,
        u.Status,
        u.CreatedDate,
        u.ModifiedDate,
        -- Calculate user stats
        (SELECT COUNT(*) FROM [Customer].[Orders] WHERE UserId = @UserId) AS TotalOrders,
        (SELECT COUNT(*) FROM [Customer].[Orders] 
         WHERE UserId = @UserId 
         AND OrderStatus IN ('PENDING', 'ACCEPTED', 'INPROGRESS', 'OUT FOR DELIVERY')) AS ActiveOrders,
        (SELECT COUNT(*) FROM [Customer].[Orders] 
         WHERE UserId = @UserId 
         AND OrderStatus = 'COMLETED') AS CompletedOrders,
        (SELECT COUNT(*) FROM [Customer].[Orders] 
         WHERE UserId = @UserId 
         AND OrderStatus = 'CANCELLED') AS CancelledOrders,
        (SELECT ISNULL(SUM(p.Amount), 0) 
         FROM [Customer].[Orders] o 
         INNER JOIN [Customer].[Payments] p ON o.PaymentId = p.PaymentId 
         WHERE o.UserId = @UserId AND p.PaymentStatus = 'SUCCESS') AS TotalSpent,
        (SELECT ISNULL(AVG(p.Amount), 0) 
         FROM [Customer].[Orders] o 
         INNER JOIN [Customer].[Payments] p ON o.PaymentId = p.PaymentId 
         WHERE o.UserId = @UserId AND p.PaymentStatus = 'SUCCESS') AS AverageOrderValue,
        DATEDIFF(DAY, u.CreatedDate, GETDATE()) AS DaysSinceRegistration,
        (SELECT MAX(o.CreatedDate) FROM [Customer].[Orders] o WHERE o.UserId = @UserId) AS LastOrderDate,
        -- Address count
        (SELECT COUNT(*) FROM [Customer].[UserAddress] WHERE UserId = @UserId AND IsActive = 1) AS TotalAddresses,
        -- Preference count
        (SELECT COUNT(*) FROM [Customer].[UserPreferences] WHERE UserId = @UserId AND IsActive = 1) AS TotalPreferences
    FROM [Customer].[Users] u
    WHERE u.UserId = @UserId;

    -- Result Set 2: User Addresses
    SELECT 
        AddressId,
        UserId,
        Address,
        AddressType,
        AddressLine1,
        AddressLine2,
        City,
        State,
        Country,
        PostalCode,
        Latitude,
        Longitude,
        IsDefault,
        IsActive,
        CreatedDate,
        ModifiedDate
    FROM [Customer].[UserAddress]
    WHERE UserId = @UserId AND IsActive = 1
    ORDER BY IsDefault DESC, CreatedDate DESC;

    -- Result Set 3: User Preferences
    SELECT 
        PreferenceId,
        UserId,
        PreferenceKey,
        PreferenceValue,
        PreferenceType,
        Priority,
        IsActive,
        CreatedDate,
        ModifiedDate
    FROM [Customer].[UserPreferences]
    WHERE UserId = @UserId AND IsActive = 1
    ORDER BY Priority ASC, PreferenceType, CreatedDate DESC;

    -- Result Set 4: Pending/Active Orders (Live Activity)
    SELECT 
        o.OrderId,
        o.OrderName,
        o.OrderStatus,
        o.RiskLevel,
        o.IsBlocked,
        o.CreatedDate,
        o.ModifiedDate,
        -- Vendor Details
        v.VendorId,
        e.EntityName AS VendorName,
        v.PrimaryContactName AS VendorContact,
        v.Phone AS VendorPhone,
        v.ServiceType,
        e.Address AS VendorAddress,
        e.City AS VendorCity,
        e.State AS VendorState,
        e.Country AS VendorCountry,
        e.Latitude AS VendorLatitude,
        e.Longitude AS VendorLongitude,
        v.WorkingDays,
        v.WorkingHours,
        v.IsAvailable AS VendorIsAvailable,
        -- Partner Details
        part.PartnerId,
        pe.EntityName AS PartnerName,
        -- Payment Details
        p.PaymentId,
        p.Amount,
        p.Currency,
        p.PaymentStatus,
        p.PaymentMode,
        p.Gateway AS PaymentGateway,
        -- Category Details
        c.CategoryName,
        sc.SubCategoryName,
        -- Product Details
        prod.ProductId,
        prod.ProductName,
        -- Status Information
        CASE 
            WHEN o.OrderStatus = 'PENDING' THEN 'Waiting for acceptance'
            WHEN o.OrderStatus = 'ACCEPTED' THEN 'Vendor accepted - preparing'
            WHEN o.OrderStatus = 'INPROGRESS' THEN 'In progress'
            WHEN o.OrderStatus = 'OUT FOR DELIVERY' THEN 'Out for delivery - arriving soon'
            ELSE o.OrderStatus
        END AS StatusMessage,
        DATEDIFF(MINUTE, o.ModifiedDate, GETDATE()) AS MinutesSinceUpdate,
        DATEDIFF(MINUTE, o.CreatedDate, GETDATE()) AS OrderAge,
        CASE 
            WHEN o.OrderStatus = 'OUT FOR DELIVERY' THEN '10-15 minutes'
            WHEN o.OrderStatus = 'INPROGRESS' THEN '20-30 minutes'
            WHEN o.OrderStatus = 'ACCEPTED' THEN '30-45 minutes'
            ELSE 'Calculating...'
        END AS EstimatedTime
    FROM [Customer].[Orders] o
    LEFT JOIN [Vendor].[Vendors] v ON o.VendorId = v.VendorId
    LEFT JOIN [Vendor].[Entity] e ON v.EntityId = e.EntityId
    LEFT JOIN [Partner].[Partners] part ON o.PartnerId = part.PartnerId
    LEFT JOIN [Vendor].[Entity] pe ON part.EntityId = pe.EntityId
    LEFT JOIN [Customer].[Payments] p ON o.PaymentId = p.PaymentId
    LEFT JOIN [Audit].[Category] c ON v.CategoryId = c.CategoryId
    LEFT JOIN [Audit].[SubCategory] sc ON v.SubCategoryId = sc.SubCategoryId
    LEFT JOIN [Audit].[Product] prod ON o.ProductId = prod.ProductId
    WHERE o.UserId = @UserId 
        AND o.OrderStatus IN ('PENDING', 'ACCEPTED', 'INPROGRESS', 'OUT FOR DELIVERY')
        AND o.IsBlocked = 0
    ORDER BY 
        CASE o.OrderStatus
            WHEN 'OUT FOR DELIVERY' THEN 1
            WHEN 'INPROGRESS' THEN 2
            WHEN 'ACCEPTED' THEN 3
            WHEN 'PENDING' THEN 4
        END,
        o.ModifiedDate DESC;

    -- Result Set 5: LLM Generated Dashboard Content (AI Picks, Suggestions, Recommendations)
    -- Filtered by user preferences
    SELECT 
        dc.ContentId,
        dc.ContentType,
        dc.Title,
        dc.Description,
        dc.ImageUrl,
        dc.ActionType,
        dc.ActionData,
        dc.Priority,
        dc.Tags,
        dc.ValidFrom,
        dc.ValidUntil,
        -- Related entity details
        c.CategoryName,
        e.EntityName AS VendorName,
        e.City AS VendorCity,
        e.State AS VendorState,
        v.ServiceType,
        pe.EntityName AS PartnerName,
        prod.ProductName,
        dc.Metadata,
        dc.CreatedDate,
        -- Check if content matches user preferences
        CASE 
            WHEN EXISTS (
                SELECT 1 FROM [Customer].[UserPreferences] up
                WHERE up.UserId = @UserId 
                  AND up.IsActive = 1
                  AND (dc.Tags LIKE '%' + up.PreferenceValue + '%' 
                       OR dc.Title LIKE '%' + up.PreferenceValue + '%'
                       OR dc.Description LIKE '%' + up.PreferenceValue + '%'
                       OR c.CategoryName LIKE '%' + up.PreferenceValue + '%')
            )
            THEN 1
            ELSE 0
        END AS MatchesPreferences
    FROM [Customer].[DashboardContent] dc
    LEFT JOIN [Audit].[Category] c ON dc.CategoryId = c.CategoryId
    LEFT JOIN [Vendor].[Vendors] v ON dc.VendorId = v.VendorId
    LEFT JOIN [Vendor].[Entity] e ON v.EntityId = e.EntityId
    LEFT JOIN [Partner].[Partners] part ON dc.PartnerId = part.PartnerId
    LEFT JOIN [Vendor].[Entity] pe ON part.EntityId = pe.EntityId
    LEFT JOIN [Audit].[Product] prod ON dc.ProductId = prod.ProductId
    WHERE dc.UserId = @UserId
        AND dc.IsActive = 1
        AND (dc.ValidFrom IS NULL OR dc.ValidFrom <= GETDATE())
        AND (dc.ValidUntil IS NULL OR dc.ValidUntil >= GETDATE())
    ORDER BY 
        -- Prioritize content matching user preferences
        CASE 
            WHEN EXISTS (
                SELECT 1 FROM [Customer].[UserPreferences] up
                WHERE up.UserId = @UserId 
                  AND up.IsActive = 1
                  AND (dc.Tags LIKE '%' + up.PreferenceValue + '%' 
                       OR dc.Title LIKE '%' + up.PreferenceValue + '%'
                       OR dc.Description LIKE '%' + up.PreferenceValue + '%')
            )
            THEN 0
            ELSE 1
        END,
        dc.Priority ASC, 
        dc.CreatedDate DESC;

    -- Result Set 6: Recent Completed Orders (for reference/reorder)
    SELECT TOP 5
        o.OrderId,
        o.OrderName,
        o.OrderStatus,
        e.EntityName AS VendorName,
        e.City AS VendorCity,
        v.ServiceType,
        c.CategoryName,
        sc.SubCategoryName,
        prod.ProductName,
        p.Amount,
        p.Currency,
        p.PaymentMode,
        o.CreatedDate,
        o.ModifiedDate,
        DATEDIFF(DAY, o.CreatedDate, GETDATE()) AS DaysAgo,
        DATEDIFF(HOUR, o.CreatedDate, GETDATE()) AS HoursAgo
    FROM [Customer].[Orders] o
    LEFT JOIN [Vendor].[Vendors] v ON o.VendorId = v.VendorId
    LEFT JOIN [Vendor].[Entity] e ON v.EntityId = e.EntityId
    LEFT JOIN [Customer].[Payments] p ON o.PaymentId = p.PaymentId
    LEFT JOIN [Audit].[Category] c ON v.CategoryId = c.CategoryId
    LEFT JOIN [Audit].[SubCategory] sc ON v.SubCategoryId = sc.SubCategoryId
    LEFT JOIN [Audit].[Product] prod ON o.ProductId = prod.ProductId
    WHERE o.UserId = @UserId 
        AND o.OrderStatus = 'COMLETED'
    ORDER BY o.CreatedDate DESC;

    -- Result Set 7: User Insights & Analytics
    SELECT 
        @UserId AS UserId,
        -- Favorite categories based on order history
        (SELECT TOP 5 
            c.CategoryId,
            c.CategoryName,
            COUNT(*) AS OrderCount,
            SUM(p.Amount) AS TotalSpent
         FROM [Customer].[Orders] o
         INNER JOIN [Vendor].[Vendors] v ON o.VendorId = v.VendorId
         INNER JOIN [Audit].[Category] c ON v.CategoryId = c.CategoryId
         LEFT JOIN [Customer].[Payments] p ON o.PaymentId = p.PaymentId
         WHERE o.UserId = @UserId AND p.PaymentStatus = 'SUCCESS'
         GROUP BY c.CategoryId, c.CategoryName
         ORDER BY COUNT(*) DESC
         FOR JSON PATH) AS FavoriteCategories,
        -- Most used vendors
        (SELECT TOP 5
            v.VendorId,
            e.EntityName AS VendorName,
            COUNT(*) AS OrderCount,
            SUM(p.Amount) AS TotalSpent,
            AVG(p.Amount) AS AvgOrderValue
         FROM [Customer].[Orders] o
         INNER JOIN [Vendor].[Vendors] v ON o.VendorId = v.VendorId
         INNER JOIN [Vendor].[Entity] e ON v.EntityId = e.EntityId
         LEFT JOIN [Customer].[Payments] p ON o.PaymentId = p.PaymentId
         WHERE o.UserId = @UserId AND p.PaymentStatus = 'SUCCESS'
         GROUP BY v.VendorId, e.EntityName
         ORDER BY COUNT(*) DESC
         FOR JSON PATH) AS FavoriteVendors,
        -- Preferred payment methods
        (SELECT 
            p.PaymentMode,
            COUNT(*) AS UsageCount
         FROM [Customer].[Orders] o
         INNER JOIN [Customer].[Payments] p ON o.PaymentId = p.PaymentId
         WHERE o.UserId = @UserId AND p.PaymentStatus = 'SUCCESS'
         GROUP BY p.PaymentMode
         ORDER BY COUNT(*) DESC
         FOR JSON PATH) AS PreferredPaymentMethods;

END
GO
/****** Object:  StoredProcedure [Customer].[usp_GetUserDashboardHeader]    Script Date: 15-02-2026 20:06:59 ******/
SET ANSI_NULLS ON
GO
SET QUOTED_IDENTIFIER ON
GO
CREATE   PROCEDURE [Customer].[usp_GetUserDashboardHeader]
    @UserId UNIQUEIDENTIFIER
AS
BEGIN
    SET NOCOUNT ON;
    
    BEGIN TRY
        -- Get user's active live orders (in progress, out for delivery)
        SELECT 
            o.OrderId,
            o.OrderName,
            o.OrderStatus,
            o.RiskLevel,
            o.CreatedDate,
            p.Amount,
            p.Currency,
            p.PaymentStatus,
            'LIVE_ACTIVITY' AS ContentType,
            CASE 
                WHEN o.OrderStatus = 'OUT FOR DELIVERY' THEN 1
                WHEN o.OrderStatus = 'INPROGRESS' THEN 2
                ELSE 3
            END AS DisplayPriority
        FROM [Customer].[Orders] o
        LEFT JOIN [Customer].[Payments] p ON o.PaymentId = p.PaymentId
        WHERE o.UserId = @UserId
            AND o.OrderStatus IN ('INPROGRESS', 'OUT FOR DELIVERY')
            AND o.IsBlocked = 0
        ORDER BY DisplayPriority, o.CreatedDate DESC;
        
        -- Get active dashboard content sorted by priority
        SELECT 
            dc.ContentId,
            dc.ContentType,
            dc.Title,
            dc.Description,
            dc.ImageUrl,
            dc.ActionType,
            dc.ActionData,
            dc.Priority,
            dc.Tags,
            dc.ValidFrom,
            dc.ValidUntil,
            dc.CategoryId,
            dc.ProductId,
            dc.VendorId,
            dc.PartnerId,
            dc.Metadata,
            dc.CreatedDate
        FROM [Customer].[DashboardContent] dc
        WHERE dc.UserId = @UserId
            AND dc.IsActive = 1
            AND (dc.ValidFrom IS NULL OR dc.ValidFrom <= SYSDATETIME())
            AND (dc.ValidUntil IS NULL OR dc.ValidUntil >= SYSDATETIME())
        ORDER BY dc.Priority ASC, dc.CreatedDate DESC;
        
        -- Get user preferences for context
        SELECT 
            PreferenceKey,
            PreferenceValue,
            PreferenceType,
            Priority
        FROM [Customer].[UserPreferences]
        WHERE UserId = @UserId
            AND IsActive = 1
        ORDER BY Priority ASC;
        
        -- Get user's default address for location-based recommendations
        SELECT TOP 1
            AddressId,
            Address,
            AddressType,
            City,
            State,
            Country,
            PostalCode,
            Latitude,
            Longitude
        FROM [Customer].[UserAddress]
        WHERE UserId = @UserId
            AND IsActive = 1
            AND IsDefault = 1;
            
    END TRY
    BEGIN CATCH
        DECLARE @ErrorMessage NVARCHAR(4000) = ERROR_MESSAGE();
        DECLARE @ErrorSeverity INT = ERROR_SEVERITY();
        DECLARE @ErrorState INT = ERROR_STATE();
        
        RAISERROR(@ErrorMessage, @ErrorSeverity, @ErrorState);
    END CATCH
END
GO
/****** Object:  StoredProcedure [Customer].[usp_GetUserOrders]    Script Date: 15-02-2026 20:06:59 ******/
SET ANSI_NULLS ON
GO
SET QUOTED_IDENTIFIER ON
GO
CREATE PROCEDURE [Customer].[usp_GetUserOrders]
    @UserId UNIQUEIDENTIFIER
AS
BEGIN
    SET NOCOUNT ON;

    SELECT
        OrderId,
        OrderName,
        ProductId,
        PartnerId,
        VendorId,
        UserId,
        PaymentId,
        OrderStatus,
        RiskLevel,
        IsBlocked,
        CreatedDate,
        ModifiedDate,
        RowStamp
    FROM [Customer].[Orders]
    WHERE UserId = @UserId;
END
GO
/****** Object:  StoredProcedure [Customer].[usp_GetUsersByPreference]    Script Date: 15-02-2026 20:06:59 ******/
SET ANSI_NULLS ON
GO
SET QUOTED_IDENTIFIER ON
GO

CREATE PROCEDURE [Customer].[usp_GetUsersByPreference]
    @PreferenceType NVARCHAR(50) = NULL,
    @PreferenceKeyword NVARCHAR(100) = NULL
AS
BEGIN
    SET NOCOUNT ON;
    
    -- Get users matching specific preferences
    -- Useful for targeted marketing or personalized content delivery
    SELECT 
        u.UserId,
        u.CognitoUserId,
        u.Phone,
        u.Email,
        u.Address,
        u.AddressType,
        u.MyPreferences,
        u.PreferenceType,
        u.Status,
        u.CreatedDate,
        -- User stats
        (SELECT COUNT(*) FROM [Customer].[Orders] WHERE UserId = u.UserId) AS TotalOrders,
        (SELECT ISNULL(SUM(p.Amount), 0) 
         FROM [Customer].[Orders] o 
         INNER JOIN [Customer].[Payments] p ON o.PaymentId = p.PaymentId 
         WHERE o.UserId = u.UserId AND p.PaymentStatus = 'SUCCESS') AS TotalSpent
    FROM [Customer].[Users] u
    WHERE u.Status = 'ACTIVE'
        AND (@PreferenceType IS NULL OR u.PreferenceType = @PreferenceType)
        AND (@PreferenceKeyword IS NULL OR u.MyPreferences LIKE '%' + @PreferenceKeyword + '%')
    ORDER BY u.CreatedDate DESC;
END
GO
/****** Object:  StoredProcedure [Customer].[usp_GetVendorEarnings]    Script Date: 15-02-2026 20:06:59 ******/
SET ANSI_NULLS ON
GO
SET QUOTED_IDENTIFIER ON
GO

CREATE   PROCEDURE [Customer].[usp_GetVendorEarnings]
    @VendorId UNIQUEIDENTIFIER,
    @TimePeriod NVARCHAR(20) = 'LIFETIME',  -- TODAY, WEEKLY, MONTHLY, SIXMONTHS, YEARLY, LIFETIME
    @PaymentStatus NVARCHAR(20) = NULL,      -- Optional: Filter by payment status (SUCCESS/FAILED)
    @StartDate DATETIME2(7) = NULL,          -- Optional: Custom date range (overrides TimePeriod)
    @EndDate DATETIME2(7) = NULL,            -- Optional: Custom date range (overrides TimePeriod)
    @IncludeOrderDetails BIT = 0             -- Optional: Include detailed order information
AS
BEGIN
    SET NOCOUNT ON;
    
    BEGIN TRY
        -- Validate VendorId
        IF @VendorId IS NULL
        BEGIN
            RAISERROR('VendorId is required', 16, 1);
            RETURN;
        END
        
        -- Declare variables for calculated date range
        DECLARE @CalculatedStartDate DATETIME2(7);
        DECLARE @CalculatedEndDate DATETIME2(7);
        DECLARE @CurrentDateTime DATETIME2(7) = SYSDATETIME();
        
        -- If custom date range is provided, use it; otherwise calculate based on TimePeriod
        IF @StartDate IS NOT NULL OR @EndDate IS NOT NULL
        BEGIN
            SET @CalculatedStartDate = @StartDate;
            SET @CalculatedEndDate = @EndDate;
        END
        ELSE
        BEGIN
            -- Calculate date range based on TimePeriod
            SET @TimePeriod = UPPER(LTRIM(RTRIM(ISNULL(@TimePeriod, 'LIFETIME'))));
            
            IF @TimePeriod = 'TODAY'
            BEGIN
                SET @CalculatedStartDate = CAST(CAST(@CurrentDateTime AS DATE) AS DATETIME2(7));
                SET @CalculatedEndDate = @CurrentDateTime;
            END
            ELSE IF @TimePeriod = 'WEEKLY'
            BEGIN
                SET @CalculatedStartDate = DATEADD(DAY, -7, @CurrentDateTime);
                SET @CalculatedEndDate = @CurrentDateTime;
            END
            ELSE IF @TimePeriod = 'MONTHLY'
            BEGIN
                SET @CalculatedStartDate = DATEADD(MONTH, -1, @CurrentDateTime);
                SET @CalculatedEndDate = @CurrentDateTime;
            END
            ELSE IF @TimePeriod = 'SIXMONTHS'
            BEGIN
                SET @CalculatedStartDate = DATEADD(MONTH, -6, @CurrentDateTime);
                SET @CalculatedEndDate = @CurrentDateTime;
            END
            ELSE IF @TimePeriod = 'YEARLY'
            BEGIN
                SET @CalculatedStartDate = DATEADD(YEAR, -1, @CurrentDateTime);
                SET @CalculatedEndDate = @CurrentDateTime;
            END
            ELSE IF @TimePeriod = 'LIFETIME'
            BEGIN
                SET @CalculatedStartDate = NULL;
                SET @CalculatedEndDate = NULL;
            END
            ELSE
            BEGIN
                RAISERROR('Invalid TimePeriod. Valid values are: TODAY, WEEKLY, MONTHLY, SIXMONTHS, YEARLY, LIFETIME', 16, 1);
                RETURN;
            END
        END
        
        -- Summary of earnings with period information
        SELECT 
            @VendorId AS VendorId,
            @TimePeriod AS TimePeriod,
            @CalculatedStartDate AS PeriodStartDate,
            @CalculatedEndDate AS PeriodEndDate,
            COUNT(DISTINCT o.OrderId) AS TotalOrders,
            COUNT(DISTINCT CASE WHEN p.PaymentStatus = 'SUCCESS' THEN o.OrderId END) AS SuccessfulOrders,
            COUNT(DISTINCT CASE WHEN p.PaymentStatus = 'FAILED' THEN o.OrderId END) AS FailedOrders,
            ISNULL(SUM(CASE WHEN p.PaymentStatus = 'SUCCESS' THEN p.Amount END), 0) AS TotalEarnings,
            ISNULL(SUM(CASE WHEN p.PaymentStatus = 'FAILED' THEN p.Amount END), 0) AS FailedPaymentsAmount,
            ISNULL(SUM(p.Amount), 0) AS TotalAmount,
            ISNULL(AVG(CASE WHEN p.PaymentStatus = 'SUCCESS' THEN p.Amount END), 0) AS AverageEarningsPerOrder,
            MIN(o.CreatedDate) AS FirstOrderDate,
            MAX(o.CreatedDate) AS LastOrderDate
        FROM [Customer].[Orders] o
        INNER JOIN [Customer].[Payments] p ON o.PaymentId = p.PaymentId
        WHERE o.VendorId = @VendorId
            AND (@PaymentStatus IS NULL OR p.PaymentStatus = @PaymentStatus)
            AND (@CalculatedStartDate IS NULL OR o.CreatedDate >= @CalculatedStartDate)
            AND (@CalculatedEndDate IS NULL OR o.CreatedDate <= @CalculatedEndDate);
        
        -- Earnings breakdown by currency
        SELECT 
            p.Currency,
            COUNT(DISTINCT o.OrderId) AS OrderCount,
            SUM(CASE WHEN p.PaymentStatus = 'SUCCESS' THEN p.Amount ELSE 0 END) AS SuccessfulEarnings,
            SUM(CASE WHEN p.PaymentStatus = 'FAILED' THEN p.Amount ELSE 0 END) AS FailedAmount,
            SUM(p.Amount) AS TotalAmount
        FROM [Customer].[Orders] o
        INNER JOIN [Customer].[Payments] p ON o.PaymentId = p.PaymentId
        WHERE o.VendorId = @VendorId
            AND (@PaymentStatus IS NULL OR p.PaymentStatus = @PaymentStatus)
            AND (@CalculatedStartDate IS NULL OR o.CreatedDate >= @CalculatedStartDate)
            AND (@CalculatedEndDate IS NULL OR o.CreatedDate <= @CalculatedEndDate)
        GROUP BY p.Currency
        ORDER BY SuccessfulEarnings DESC;
        
        -- Detailed order information (optional)
        IF @IncludeOrderDetails = 1
        BEGIN
            SELECT 
                o.OrderId,
                o.OrderName,
                o.ProductId,
                o.PartnerId,
                o.UserId,
                o.OrderStatus,
                o.RiskLevel,
                o.IsBlocked,
                o.CreatedDate AS OrderCreatedDate,
                p.PaymentId,
                p.PaymentMode,
                p.Amount,
                p.Currency,
                p.Gateway,
                p.PaymentStatus,
                p.CreatedDate AS PaymentCreatedDate,
                DATEDIFF(DAY, o.CreatedDate, @CurrentDateTime) AS DaysAgo
            FROM [Customer].[Orders] o
            INNER JOIN [Customer].[Payments] p ON o.PaymentId = p.PaymentId
            WHERE o.VendorId = @VendorId
                AND (@PaymentStatus IS NULL OR p.PaymentStatus = @PaymentStatus)
                AND (@CalculatedStartDate IS NULL OR o.CreatedDate >= @CalculatedStartDate)
                AND (@CalculatedEndDate IS NULL OR o.CreatedDate <= @CalculatedEndDate)
            ORDER BY o.CreatedDate DESC;
        END
        
    END TRY
    BEGIN CATCH
        -- Return error information
        SELECT 
            ERROR_NUMBER() AS ErrorNumber,
            ERROR_MESSAGE() AS ErrorMessage,
            ERROR_LINE() AS ErrorLine,
            ERROR_SEVERITY() AS ErrorSeverity,
            ERROR_STATE() AS ErrorState;
            
        THROW;
    END CATCH
END
GO
/****** Object:  StoredProcedure [Customer].[usp_GetVendorEarningsTrend]    Script Date: 15-02-2026 20:06:59 ******/
SET ANSI_NULLS ON
GO
SET QUOTED_IDENTIFIER ON
GO

CREATE   PROCEDURE [Customer].[usp_GetVendorEarningsTrend]
    @VendorId UNIQUEIDENTIFIER,
    @TimePeriod NVARCHAR(20) = 'MONTHLY'  -- TODAY, WEEKLY, MONTHLY, SIXMONTHS, YEARLY
AS
BEGIN
    SET NOCOUNT ON;
    
    BEGIN TRY
        IF @VendorId IS NULL
        BEGIN
            RAISERROR('VendorId is required', 16, 1);
            RETURN;
        END
        
        DECLARE @CalculatedStartDate DATETIME2(7);
        DECLARE @CalculatedEndDate DATETIME2(7);
        DECLARE @CurrentDateTime DATETIME2(7) = SYSDATETIME();
        
        SET @TimePeriod = UPPER(LTRIM(RTRIM(ISNULL(@TimePeriod, 'MONTHLY'))));
        
        -- Calculate date range based on TimePeriod
        IF @TimePeriod = 'TODAY'
        BEGIN
            SET @CalculatedStartDate = CAST(CAST(@CurrentDateTime AS DATE) AS DATETIME2(7));
            SET @CalculatedEndDate = @CurrentDateTime;
        END
        ELSE IF @TimePeriod = 'WEEKLY'
        BEGIN
            SET @CalculatedStartDate = DATEADD(DAY, -7, @CurrentDateTime);
            SET @CalculatedEndDate = @CurrentDateTime;
        END
        ELSE IF @TimePeriod = 'MONTHLY'
        BEGIN
            SET @CalculatedStartDate = DATEADD(MONTH, -1, @CurrentDateTime);
            SET @CalculatedEndDate = @CurrentDateTime;
        END
        ELSE IF @TimePeriod = 'SIXMONTHS'
        BEGIN
            SET @CalculatedStartDate = DATEADD(MONTH, -6, @CurrentDateTime);
            SET @CalculatedEndDate = @CurrentDateTime;
        END
        ELSE IF @TimePeriod = 'YEARLY'
        BEGIN
            SET @CalculatedStartDate = DATEADD(YEAR, -1, @CurrentDateTime);
            SET @CalculatedEndDate = @CurrentDateTime;
        END
        ELSE
        BEGIN
            RAISERROR('Invalid TimePeriod for trend analysis. Valid values are: TODAY, WEEKLY, MONTHLY, SIXMONTHS, YEARLY', 16, 1);
            RETURN;
        END
        
        -- Day-by-day earnings breakdown
        SELECT 
            CAST(o.CreatedDate AS DATE) AS EarningsDate,
            COUNT(DISTINCT o.OrderId) AS TotalOrders,
            COUNT(DISTINCT CASE WHEN p.PaymentStatus = 'SUCCESS' THEN o.OrderId END) AS SuccessfulOrders,
            ISNULL(SUM(CASE WHEN p.PaymentStatus = 'SUCCESS' THEN p.Amount END), 0) AS DailyEarnings,
            ISNULL(AVG(CASE WHEN p.PaymentStatus = 'SUCCESS' THEN p.Amount END), 0) AS AverageOrderValue
        FROM [Customer].[Orders] o
        INNER JOIN [Customer].[Payments] p ON o.PaymentId = p.PaymentId
        WHERE o.VendorId = @VendorId
            AND o.CreatedDate >= @CalculatedStartDate
            AND o.CreatedDate <= @CalculatedEndDate
        GROUP BY CAST(o.CreatedDate AS DATE)
        ORDER BY EarningsDate DESC;
        
    END TRY
    BEGIN CATCH
        SELECT 
            ERROR_NUMBER() AS ErrorNumber,
            ERROR_MESSAGE() AS ErrorMessage;
        THROW;
    END CATCH
END
GO
/****** Object:  StoredProcedure [Customer].[usp_GetVendorOrdersByStatus]    Script Date: 15-02-2026 20:06:59 ******/
SET ANSI_NULLS ON
GO
SET QUOTED_IDENTIFIER ON
GO

CREATE   PROCEDURE [Customer].[usp_GetVendorOrdersByStatus]
    @VendorId UNIQUEIDENTIFIER,
    @OrderStatus NVARCHAR(50) = NULL,        -- Optional: Filter by specific status
    @RiskLevel NVARCHAR(20) = NULL,          -- Optional: Filter by risk level
    @IsBlocked BIT = NULL,                   -- Optional: Filter by blocked status
    @StartDate DATETIME2(7) = NULL,          -- Optional: Filter by date range
    @EndDate DATETIME2(7) = NULL,            -- Optional: Filter by date range
    @IncludePaymentDetails BIT = 1           -- Include payment information
AS
BEGIN
    SET NOCOUNT ON;
    
    BEGIN TRY
        -- Validate VendorId
        IF @VendorId IS NULL
        BEGIN
            RAISERROR('VendorId is required', 16, 1);
            RETURN;
        END
        
        DECLARE @CurrentDateTime DATETIME2(7) = SYSDATETIME();
        
        -- Summary of orders by status
        SELECT 
            @VendorId AS VendorId,
            COUNT(DISTINCT OrderId) AS TotalOrders,
            COUNT(DISTINCT CASE WHEN OrderStatus = 'PENDING' THEN OrderId END) AS PendingOrders,
            COUNT(DISTINCT CASE WHEN OrderStatus = 'ACCEPTED' THEN OrderId END) AS AcceptedOrders,
            COUNT(DISTINCT CASE WHEN OrderStatus = 'INPROGRESS' THEN OrderId END) AS InProgressOrders,
            COUNT(DISTINCT CASE WHEN OrderStatus = 'OUT FOR DELIVERY' THEN OrderId END) AS OutForDeliveryOrders,
            COUNT(DISTINCT CASE WHEN OrderStatus = 'COMLETED' THEN OrderId END) AS CompletedOrders,
            COUNT(DISTINCT CASE WHEN OrderStatus = 'CANCELLED' THEN OrderId END) AS CancelledOrders,
            COUNT(DISTINCT CASE WHEN IsBlocked = 1 THEN OrderId END) AS BlockedOrders,
            COUNT(DISTINCT CASE WHEN RiskLevel = 'HIGH' THEN OrderId END) AS HighRiskOrders,
            COUNT(DISTINCT CASE WHEN RiskLevel = 'MEDIUM' THEN OrderId END) AS MediumRiskOrders,
            COUNT(DISTINCT CASE WHEN RiskLevel = 'LOW' THEN OrderId END) AS LowRiskOrders
        FROM [Customer].[Orders]
        WHERE VendorId = @VendorId
            AND (@OrderStatus IS NULL OR OrderStatus = @OrderStatus)
            AND (@RiskLevel IS NULL OR RiskLevel = @RiskLevel)
            AND (@IsBlocked IS NULL OR IsBlocked = @IsBlocked)
            AND (@StartDate IS NULL OR CreatedDate >= @StartDate)
            AND (@EndDate IS NULL OR CreatedDate <= @EndDate);
        
        -- Detailed order information
        IF @IncludePaymentDetails = 1
        BEGIN
            -- With payment details
            SELECT 
                o.OrderId,
                o.OrderName,
                o.OrderStatus,
                o.RiskLevel,
                o.IsBlocked,
                o.ProductId,
                o.PartnerId,
                o.UserId,
                o.CreatedDate AS OrderCreatedDate,
                o.ModifiedDate AS OrderModifiedDate,
                DATEDIFF(DAY, o.CreatedDate, @CurrentDateTime) AS DaysOld,
                p.PaymentId,
                p.PaymentMode,
                p.Amount,
                p.Currency,
                p.Gateway,
                p.PaymentStatus,
                p.CreatedDate AS PaymentCreatedDate,
                CASE 
                    WHEN o.OrderStatus = 'PENDING' THEN 1
                    WHEN o.OrderStatus = 'ACCEPTED' THEN 2
                    WHEN o.OrderStatus = 'INPROGRESS' THEN 3
                    WHEN o.OrderStatus = 'OUT FOR DELIVERY' THEN 4
                    WHEN o.OrderStatus = 'COMLETED' THEN 5
                    WHEN o.OrderStatus = 'CANCELLED' THEN 6
                    ELSE 99
                END AS StatusOrder
            FROM [Customer].[Orders] o
            LEFT JOIN [Customer].[Payments] p ON o.PaymentId = p.PaymentId
            WHERE o.VendorId = @VendorId
                AND (@OrderStatus IS NULL OR o.OrderStatus = @OrderStatus)
                AND (@RiskLevel IS NULL OR o.RiskLevel = @RiskLevel)
                AND (@IsBlocked IS NULL OR o.IsBlocked = @IsBlocked)
                AND (@StartDate IS NULL OR o.CreatedDate >= @StartDate)
                AND (@EndDate IS NULL OR o.CreatedDate <= @EndDate)
            ORDER BY StatusOrder, o.CreatedDate DESC;
        END
        ELSE
        BEGIN
            -- Without payment details
            SELECT 
                o.OrderId,
                o.OrderName,
                o.OrderStatus,
                o.RiskLevel,
                o.IsBlocked,
                o.ProductId,
                o.PartnerId,
                o.UserId,
                o.PaymentId,
                o.CreatedDate AS OrderCreatedDate,
                o.ModifiedDate AS OrderModifiedDate,
                DATEDIFF(DAY, o.CreatedDate, @CurrentDateTime) AS DaysOld,
                CASE 
                    WHEN o.OrderStatus = 'PENDING' THEN 1
                    WHEN o.OrderStatus = 'ACCEPTED' THEN 2
                    WHEN o.OrderStatus = 'INPROGRESS' THEN 3
                    WHEN o.OrderStatus = 'OUT FOR DELIVERY' THEN 4
                    WHEN o.OrderStatus = 'COMLETED' THEN 5
                    WHEN o.OrderStatus = 'CANCELLED' THEN 6
                    ELSE 99
                END AS StatusOrder
            FROM [Customer].[Orders] o
            WHERE o.VendorId = @VendorId
                AND (@OrderStatus IS NULL OR o.OrderStatus = @OrderStatus)
                AND (@RiskLevel IS NULL OR o.RiskLevel = @RiskLevel)
                AND (@IsBlocked IS NULL OR o.IsBlocked = @IsBlocked)
                AND (@StartDate IS NULL OR o.CreatedDate >= @StartDate)
                AND (@EndDate IS NULL OR o.CreatedDate <= @EndDate)
            ORDER BY StatusOrder, o.CreatedDate DESC;
        END
        
        -- Orders count by status (for visualization/reporting)
        SELECT 
            OrderStatus,
            COUNT(*) AS OrderCount,
            COUNT(CASE WHEN IsBlocked = 1 THEN 1 END) AS BlockedCount,
            COUNT(CASE WHEN RiskLevel = 'HIGH' THEN 1 END) AS HighRiskCount
        FROM [Customer].[Orders]
        WHERE VendorId = @VendorId
            AND (@OrderStatus IS NULL OR OrderStatus = @OrderStatus)
            AND (@RiskLevel IS NULL OR RiskLevel = @RiskLevel)
            AND (@IsBlocked IS NULL OR IsBlocked = @IsBlocked)
            AND (@StartDate IS NULL OR CreatedDate >= @StartDate)
            AND (@EndDate IS NULL OR CreatedDate <= @EndDate)
        GROUP BY OrderStatus
        ORDER BY 
            CASE 
                WHEN OrderStatus = 'PENDING' THEN 1
                WHEN OrderStatus = 'ACCEPTED' THEN 2
                WHEN OrderStatus = 'INPROGRESS' THEN 3
                WHEN OrderStatus = 'OUT FOR DELIVERY' THEN 4
                WHEN OrderStatus = 'COMLETED' THEN 5
                WHEN OrderStatus = 'CANCELLED' THEN 6
                ELSE 99
            END;
        
    END TRY
    BEGIN CATCH
        -- Return error information
        SELECT 
            ERROR_NUMBER() AS ErrorNumber,
            ERROR_MESSAGE() AS ErrorMessage,
            ERROR_LINE() AS ErrorLine,
            ERROR_SEVERITY() AS ErrorSeverity,
            ERROR_STATE() AS ErrorState;
            
        THROW;
    END CATCH
END
GO
/****** Object:  StoredProcedure [Customer].[usp_SaveDashboardContent]    Script Date: 15-02-2026 20:06:59 ******/
SET ANSI_NULLS ON
GO
SET QUOTED_IDENTIFIER ON
GO

CREATE PROCEDURE [Customer].[usp_SaveDashboardContent]
    @UserId UNIQUEIDENTIFIER,
    @ContentType NVARCHAR(50),
    @Title NVARCHAR(200),
    @Description NVARCHAR(1000) = NULL,
    @ImageUrl NVARCHAR(500) = NULL,
    @ActionType NVARCHAR(50) = NULL,
    @ActionData NVARCHAR(MAX) = NULL,
    @Priority INT = 100,
    @Tags NVARCHAR(500) = NULL,
    @ValidFrom DATETIME2(7) = NULL,
    @ValidUntil DATETIME2(7) = NULL,
    @CategoryId UNIQUEIDENTIFIER = NULL,
    @ProductId UNIQUEIDENTIFIER = NULL,
    @VendorId UNIQUEIDENTIFIER = NULL,
    @PartnerId UNIQUEIDENTIFIER = NULL,
    @Metadata NVARCHAR(MAX) = NULL,
    @ContentId UNIQUEIDENTIFIER OUTPUT
AS
BEGIN
    SET NOCOUNT ON;
    
    BEGIN TRY
        BEGIN TRANSACTION;
        
        -- Generate new ContentId
        SET @ContentId = NEWID();
        
        -- Insert dashboard content
        INSERT INTO [Customer].[DashboardContent] (
            ContentId,
            UserId,
            ContentType,
            Title,
            Description,
            ImageUrl,
            ActionType,
            ActionData,
            Priority,
            Tags,
            ValidFrom,
            ValidUntil,
            CategoryId,
            ProductId,
            VendorId,
            PartnerId,
            Metadata,
            IsActive
        )
        VALUES (
            @ContentId,
            @UserId,
            @ContentType,
            @Title,
            @Description,
            @ImageUrl,
            @ActionType,
            @ActionData,
            @Priority,
            @Tags,
            @ValidFrom,
            @ValidUntil,
            @CategoryId,
            @ProductId,
            @VendorId,
            @PartnerId,
            @Metadata,
            1
        );
        
        COMMIT TRANSACTION;
        
        -- Return the created content
        SELECT 
            ContentId,
            UserId,
            ContentType,
            Title,
            Description,
            ImageUrl,
            ActionType,
            Priority,
            CreatedDate
        FROM [Customer].[DashboardContent]
        WHERE ContentId = @ContentId;
        
    END TRY
    BEGIN CATCH
        IF @@TRANCOUNT > 0
            ROLLBACK TRANSACTION;
            
        THROW;
    END CATCH
END
GO
/****** Object:  StoredProcedure [Customer].[usp_SyncCognitoUser]    Script Date: 15-02-2026 20:06:59 ******/
SET ANSI_NULLS ON
GO
SET QUOTED_IDENTIFIER ON
GO

CREATE PROCEDURE [Customer].[usp_SyncCognitoUser]
    @CognitoUserId NVARCHAR(100),
    @Phone NVARCHAR(20),
    @Email NVARCHAR(100) = NULL
AS
BEGIN
    SET NOCOUNT ON;

    BEGIN TRY
        BEGIN TRANSACTION;

        IF EXISTS (SELECT 1 FROM [Customer].[Users] WHERE CognitoUserId = @CognitoUserId)
        BEGIN
            UPDATE [Customer].[Users]
            SET Phone = @Phone,
                Email = @Email,
                ModifiedDate = SYSDATETIME(),
                RowStamp = SYSDATETIME()
            WHERE CognitoUserId = @CognitoUserId;
        END
        ELSE
        BEGIN
            INSERT INTO [Customer].[Users] (CognitoUserId, Phone, Email, Status)
            VALUES (@CognitoUserId, @Phone, @Email, 'ACTIVE');
        END

        COMMIT TRANSACTION;

        SELECT
            UserId,
            CognitoUserId,
            Phone,
            Email,
            Status,
            CreatedDate,
            ModifiedDate
        FROM [Customer].[Users]
        WHERE CognitoUserId = @CognitoUserId;

    END TRY
    BEGIN CATCH
        IF @@TRANCOUNT > 0
            ROLLBACK TRANSACTION;

        THROW;
    END CATCH
END
GO
/****** Object:  StoredProcedure [Customer].[usp_TrackExploreInteraction]    Script Date: 15-02-2026 20:06:59 ******/
SET ANSI_NULLS ON
GO
SET QUOTED_IDENTIFIER ON
GO

CREATE PROCEDURE [Customer].[usp_TrackExploreInteraction]
    @UserId UNIQUEIDENTIFIER,
    @ContentId UNIQUEIDENTIFIER,
    @InteractionType NVARCHAR(20),
    @SessionId NVARCHAR(100) = NULL,
    @DeviceType NVARCHAR(20) = NULL
AS
BEGIN
    SET NOCOUNT ON;
    
    BEGIN TRY
        BEGIN TRANSACTION;
        
        -- Insert interaction
        INSERT INTO [Customer].[UserExploreInteractions] (
            UserId,
            ContentId,
            InteractionType,
            SessionId,
            DeviceType
        )
        VALUES (
            @UserId,
            @ContentId,
            @InteractionType,
            @SessionId,
            @DeviceType
        );
        
        -- Update content counters
        IF @InteractionType = 'VIEW'
        BEGIN
            UPDATE [Customer].[ExploreContent]
            SET ViewCount = ViewCount + 1
            WHERE ContentId = @ContentId;
        END
        ELSE IF @InteractionType = 'CLICK'
        BEGIN
            UPDATE [Customer].[ExploreContent]
            SET ClickCount = ClickCount + 1
            WHERE ContentId = @ContentId;
        END
        
        COMMIT TRANSACTION;
        
        SELECT 'Interaction tracked successfully' AS Message;
        
    END TRY
    BEGIN CATCH
        IF @@TRANCOUNT > 0
            ROLLBACK TRANSACTION;
            
        THROW;
    END CATCH
END
GO
/****** Object:  StoredProcedure [Customer].[usp_UpdateOrderStatus]    Script Date: 15-02-2026 20:06:59 ******/
SET ANSI_NULLS ON
GO
SET QUOTED_IDENTIFIER ON
GO

CREATE   PROCEDURE [Customer].[usp_UpdateOrderStatus]
    @OrderId UNIQUEIDENTIFIER,
    @VendorId UNIQUEIDENTIFIER,
    @NewOrderStatus NVARCHAR(50),
    @UpdateRiskLevel NVARCHAR(20) = NULL,     -- Optional: Update risk level
    @UpdateIsBlocked BIT = NULL,              -- Optional: Update blocked status
    @Remarks NVARCHAR(500) = NULL             -- Optional: Reason for status change
AS
BEGIN
    SET NOCOUNT ON;
    
    BEGIN TRY
        BEGIN TRANSACTION;
        
        -- Validate required parameters
        IF @OrderId IS NULL
        BEGIN
            RAISERROR('OrderId is required', 16, 1);
            ROLLBACK TRANSACTION;
            RETURN;
        END
        
        IF @VendorId IS NULL
        BEGIN
            RAISERROR('VendorId is required', 16, 1);
            ROLLBACK TRANSACTION;
            RETURN;
        END
        
        IF @NewOrderStatus IS NULL
        BEGIN
            RAISERROR('NewOrderStatus is required', 16, 1);
            ROLLBACK TRANSACTION;
            RETURN;
        END
        
        -- Validate order status value
        IF @NewOrderStatus NOT IN ('PENDING', 'ACCEPTED', 'INPROGRESS', 'OUT FOR DELIVERY', 'COMLETED', 'CANCELLED')
        BEGIN
            RAISERROR('Invalid OrderStatus. Valid values are: PENDING, ACCEPTED, INPROGRESS, OUT FOR DELIVERY, COMLETED, CANCELLED', 16, 1);
            ROLLBACK TRANSACTION;
            RETURN;
        END
        
        -- Validate risk level if provided
        IF @UpdateRiskLevel IS NOT NULL AND @UpdateRiskLevel NOT IN ('LOW', 'MEDIUM', 'HIGH')
        BEGIN
            RAISERROR('Invalid RiskLevel. Valid values are: LOW, MEDIUM, HIGH', 16, 1);
            ROLLBACK TRANSACTION;
            RETURN;
        END
        
        -- Check if order exists and belongs to the vendor
        DECLARE @CurrentStatus NVARCHAR(50);
        DECLARE @CurrentRiskLevel NVARCHAR(20);
        DECLARE @CurrentIsBlocked BIT;
        
        SELECT 
            @CurrentStatus = OrderStatus,
            @CurrentRiskLevel = RiskLevel,
            @CurrentIsBlocked = IsBlocked
        FROM [Customer].[Orders]
        WHERE OrderId = @OrderId AND VendorId = @VendorId;
        
        IF @CurrentStatus IS NULL
        BEGIN
            RAISERROR('Order not found or does not belong to the specified VendorId', 16, 1);
            ROLLBACK TRANSACTION;
            RETURN;
        END
        
        -- Update the order
        DECLARE @CurrentDateTime DATETIME2(7) = SYSDATETIME();
        
        UPDATE [Customer].[Orders]
        SET 
            OrderStatus = @NewOrderStatus,
            RiskLevel = ISNULL(@UpdateRiskLevel, RiskLevel),
            IsBlocked = ISNULL(@UpdateIsBlocked, IsBlocked),
            ModifiedDate = @CurrentDateTime,
            RowStamp = @CurrentDateTime
        WHERE OrderId = @OrderId AND VendorId = @VendorId;
        
        COMMIT TRANSACTION;
        
        -- Return success information with before/after details
        SELECT 
            'SUCCESS' AS Status,
            'Order status updated successfully' AS Message,
            @OrderId AS OrderId,
            @VendorId AS VendorId,
            @CurrentStatus AS PreviousStatus,
            @NewOrderStatus AS NewStatus,
            @CurrentRiskLevel AS PreviousRiskLevel,
            ISNULL(@UpdateRiskLevel, @CurrentRiskLevel) AS NewRiskLevel,
            @CurrentIsBlocked AS PreviousIsBlocked,
            ISNULL(@UpdateIsBlocked, @CurrentIsBlocked) AS NewIsBlocked,
            @Remarks AS Remarks,
            @CurrentDateTime AS UpdatedDateTime;
        
    END TRY
    BEGIN CATCH
        IF @@TRANCOUNT > 0
            ROLLBACK TRANSACTION;
            
        -- Return error information
        SELECT 
            'ERROR' AS Status,
            ERROR_MESSAGE() AS Message,
            ERROR_NUMBER() AS ErrorNumber,
            ERROR_LINE() AS ErrorLine,
            @OrderId AS OrderId,
            @VendorId AS VendorId;
            
        THROW;
    END CATCH
END
GO
/****** Object:  StoredProcedure [Customer].[usp_UpdateUserAddress]    Script Date: 15-02-2026 20:06:59 ******/
SET ANSI_NULLS ON
GO
SET QUOTED_IDENTIFIER ON
GO

CREATE PROCEDURE [Customer].[usp_UpdateUserAddress]
    @AddressId UNIQUEIDENTIFIER,
    @UserId UNIQUEIDENTIFIER,
    @Address NVARCHAR(500) = NULL,
    @AddressType NVARCHAR(25) = NULL,
    @AddressLine1 NVARCHAR(200) = NULL,
    @AddressLine2 NVARCHAR(200) = NULL,
    @City NVARCHAR(100) = NULL,
    @State NVARCHAR(100) = NULL,
    @Country NVARCHAR(100) = NULL,
    @PostalCode NVARCHAR(20) = NULL,
    @Latitude DECIMAL(20,16) = NULL,
    @Longitude DECIMAL(20,16) = NULL,
    @IsDefault BIT = NULL
AS
BEGIN
    SET NOCOUNT ON;
    
    BEGIN TRY
        BEGIN TRANSACTION;
        
        -- If setting as default, unset other defaults
        IF @IsDefault = 1
        BEGIN
            UPDATE [Customer].[UserAddress]
            SET IsDefault = 0,
                ModifiedDate = SYSDATETIME()
            WHERE UserId = @UserId 
              AND AddressId <> @AddressId 
              AND IsDefault = 1;
        END
        
        -- Update address
        UPDATE [Customer].[UserAddress]
        SET 
            Address = ISNULL(@Address, Address),
            AddressType = ISNULL(@AddressType, AddressType),
            AddressLine1 = ISNULL(@AddressLine1, AddressLine1),
            AddressLine2 = ISNULL(@AddressLine2, AddressLine2),
            City = ISNULL(@City, City),
            State = ISNULL(@State, State),
            Country = ISNULL(@Country, Country),
            PostalCode = ISNULL(@PostalCode, PostalCode),
            Latitude = ISNULL(@Latitude, Latitude),
            Longitude = ISNULL(@Longitude, Longitude),
            Location = CASE 
                WHEN @Latitude IS NOT NULL AND @Longitude IS NOT NULL 
                THEN geography::Point(@Latitude, @Longitude, 4326)
                ELSE Location 
            END,
            IsDefault = ISNULL(@IsDefault, IsDefault),
            ModifiedDate = SYSDATETIME()
        WHERE AddressId = @AddressId 
          AND UserId = @UserId;
        
        IF @@ROWCOUNT = 0
        BEGIN
            THROW 50001, 'Address not found or unauthorized', 1;
        END
        
        COMMIT TRANSACTION;
        
        -- Return updated address
        SELECT * FROM [Customer].[UserAddress]
        WHERE AddressId = @AddressId;
        
    END TRY
    BEGIN CATCH
        IF @@TRANCOUNT > 0
            ROLLBACK TRANSACTION;
            
        THROW;
    END CATCH
END
GO
/****** Object:  StoredProcedure [Customer].[usp_UpdateUserPreferences]    Script Date: 15-02-2026 20:06:59 ******/
SET ANSI_NULLS ON
GO
SET QUOTED_IDENTIFIER ON
GO

CREATE PROCEDURE [Customer].[usp_UpdateUserPreferences]
    @UserId UNIQUEIDENTIFIER,
    @Address NVARCHAR(500) = NULL,
    @AddressType NVARCHAR(25) = NULL,
    @MyPreferences NVARCHAR(500) = NULL,
    @PreferenceType NVARCHAR(50) = NULL
AS
BEGIN
    SET NOCOUNT ON;
    
    BEGIN TRY
        BEGIN TRANSACTION;
        
        -- Update user preferences
        UPDATE [Customer].[Users]
        SET 
            Address = ISNULL(@Address, Address),
            AddressType = ISNULL(@AddressType, AddressType),
            MyPreferences = ISNULL(@MyPreferences, MyPreferences),
            PreferenceType = ISNULL(@PreferenceType, PreferenceType),
            ModifiedDate = SYSDATETIME()
        WHERE UserId = @UserId;
        
        IF @@ROWCOUNT = 0
        BEGIN
            THROW 50001, 'User not found', 1;
        END
        
        COMMIT TRANSACTION;
        
        -- Return updated user info
        SELECT 
            UserId,
            CognitoUserId,
            Phone,
            Email,
            Address,
            AddressType,
            MyPreferences,
            PreferenceType,
            ModifiedDate
        FROM [Customer].[Users]
        WHERE UserId = @UserId;
        
    END TRY
    BEGIN CATCH
        IF @@TRANCOUNT > 0
            ROLLBACK TRANSACTION;
            
        THROW;
    END CATCH
END
GO
/****** Object:  StoredProcedure [Customer].[USP_UpsertOrders]    Script Date: 15-02-2026 20:06:59 ******/
SET ANSI_NULLS ON
GO
SET QUOTED_IDENTIFIER ON
GO

CREATE PROCEDURE [Customer].[USP_UpsertOrders]
    @Orders [Customer].[UDT_Orders] READONLY
AS
BEGIN
    SET NOCOUNT ON;

    BEGIN TRY
        BEGIN TRANSACTION;

        DECLARE @OutputTable TABLE ([OrderId] UNIQUEIDENTIFIER, [Action] NVARCHAR(10));

        MERGE [Customer].[Orders] AS Target
        USING @Orders AS Source
        ON Target.[OrderId] = Source.[OrderId]

        -- Update existing records
        WHEN MATCHED THEN
            UPDATE SET
                --Target.[OrderName]      = ISNULL(Source.[OrderName],    Target.[OrderName]),
                --Target.[ProductId]      = ISNULL(Source.[ProductId],    Target.[ProductId]),
                --Target.[PartnerId]      = ISNULL(Source.[PartnerId],    Target.[PartnerId]),
                --Target.[VendorId]       = ISNULL(Source.[VendorId],     Target.[VendorId]),
                --Target.[UserId]         = ISNULL(Source.[UserId],       Target.[UserId]),
                Target.[PaymentId]      = ISNULL(Source.[PaymentId],    Target.[PaymentId]),
                Target.[OrderStatus]    = ISNULL(Source.[OrderStatus],  Target.[OrderStatus]),
                Target.[RiskLevel]      = ISNULL(Source.[RiskLevel],    Target.[RiskLevel]),
                Target.[IsBlocked]      = ISNULL(Source.[IsBlocked],    Target.[IsBlocked]),
                Target.[ModifiedDate]   = SYSDATETIME(),
                Target.[RowStamp]       = SYSDATETIME()

        -- Insert new records
        WHEN NOT MATCHED BY TARGET THEN
            INSERT
            (
                [OrderId],
                [OrderName],
                [ProductId],
                [PartnerId],
                [VendorId],
                [UserId],
                [PaymentId],
                [OrderStatus],
                [RiskLevel],
                [IsBlocked],
                [CreatedDate],
                [RowStamp]
            )
            VALUES
            (
                ISNULL(Source.[OrderId], NEWID()),
                Source.[OrderName],
                Source.[ProductId],
                Source.[PartnerId],
                Source.[VendorId],
                Source.[UserId],
                Source.[PaymentId],
                Source.[OrderStatus],
                Source.[RiskLevel],
                ISNULL(Source.[IsBlocked], 0),
                SYSDATETIME(),
                SYSDATETIME()
            )
        OUTPUT Inserted.[OrderId], $action INTO @OutputTable;

        COMMIT TRANSACTION;

        -- Return the OrderIds with their action (INSERT/UPDATE)
        SELECT [OrderId], [Action] FROM @OutputTable;

    END TRY
    BEGIN CATCH
        IF @@TRANCOUNT > 0
            ROLLBACK TRANSACTION;

        SELECT
            ERROR_NUMBER()      AS [ErrorNumber],
            ERROR_SEVERITY()    AS [ErrorSeverity],
            ERROR_STATE()       AS [ErrorState],
            ERROR_PROCEDURE()   AS [ErrorProcedure],
            ERROR_LINE()        AS [ErrorLine],
            ERROR_MESSAGE()     AS [ErrorMessage];

        THROW;
    END CATCH
END
GO
/****** Object:  StoredProcedure [Customer].[usp_UpsertOrderWithPayment]    Script Date: 15-02-2026 20:06:59 ******/
SET ANSI_NULLS ON
GO
SET QUOTED_IDENTIFIER ON
GO

CREATE   PROCEDURE [Customer].[usp_UpsertOrderWithPayment]
    -- Payment Parameters
    @PaymentId UNIQUEIDENTIFIER = NULL,
    @PaymentMode NVARCHAR(50) = NULL,
    @Amount DECIMAL(10, 2) = NULL,
    @Currency NVARCHAR(10) = NULL,
    @Gateway NVARCHAR(50) = NULL,
    @PaymentStatus NVARCHAR(20) = NULL,
    
    -- Order Parameters
    @OrderId UNIQUEIDENTIFIER = NULL,
    @OrderName NVARCHAR(150) = NULL,
    @ProductId UNIQUEIDENTIFIER = NULL,
    @PartnerId UNIQUEIDENTIFIER = NULL,
    @VendorId UNIQUEIDENTIFIER = NULL,
    @UserId UNIQUEIDENTIFIER = NULL,
    @OrderStatus NVARCHAR(50) = NULL,
    @RiskLevel NVARCHAR(20) = NULL,
    @IsBlocked BIT = NULL
AS
BEGIN
    SET NOCOUNT ON;
    
    BEGIN TRY
        BEGIN TRANSACTION;
        
        -- Declare variables for return values
        DECLARE @FinalPaymentId UNIQUEIDENTIFIER;
        DECLARE @FinalOrderId UNIQUEIDENTIFIER;
        DECLARE @CurrentDateTime DATETIME2(7) = SYSDATETIME();
        
        -- ========================================
        -- HANDLE PAYMENT UPSERT
        -- ========================================
        IF @PaymentId IS NOT NULL
        BEGIN
            -- Check if Payment exists
            IF EXISTS (SELECT 1 FROM [Customer].[Payments] WHERE PaymentId = @PaymentId)
            BEGIN
                -- UPDATE existing Payment
                UPDATE [Customer].[Payments]
                SET 
                    PaymentMode = ISNULL(@PaymentMode, PaymentMode),
                    Amount = ISNULL(@Amount, Amount),
                    Currency = ISNULL(@Currency, Currency),
                    Gateway = ISNULL(@Gateway, Gateway),
                    PaymentStatus = ISNULL(@PaymentStatus, PaymentStatus),
                    ModifiedDate = @CurrentDateTime,
                    RowStamp = @CurrentDateTime
                WHERE PaymentId = @PaymentId;
                
                SET @FinalPaymentId = @PaymentId;
            END
            ELSE
            BEGIN
                -- INSERT new Payment with provided PaymentId
                SET @FinalPaymentId = @PaymentId;
                
                INSERT INTO [Customer].[Payments] 
                (
                    PaymentId,
                    PaymentMode,
                    Amount,
                    Currency,
                    Gateway,
                    PaymentStatus,
                    CreatedDate,
                    RowStamp
                )
                VALUES 
                (
                    @FinalPaymentId,
                    @PaymentMode,
                    @Amount,
                    @Currency,
                    @Gateway,
                    @PaymentStatus,
                    @CurrentDateTime,
                    @CurrentDateTime
                );
            END
        END
        ELSE IF @PaymentMode IS NOT NULL OR @Amount IS NOT NULL
        BEGIN
            -- INSERT new Payment with auto-generated PaymentId
            SET @FinalPaymentId = NEWID();
            
            INSERT INTO [Customer].[Payments] 
            (
                PaymentId,
                PaymentMode,
                Amount,
                Currency,
                Gateway,
                PaymentStatus,
                CreatedDate,
                RowStamp
            )
            VALUES 
            (
                @FinalPaymentId,
                @PaymentMode,
                @Amount,
                @Currency,
                @Gateway,
                @PaymentStatus,
                @CurrentDateTime,
                @CurrentDateTime
            );
        END
        
        -- ========================================
        -- HANDLE ORDER UPSERT
        -- ========================================
        IF @OrderId IS NOT NULL
        BEGIN
            -- Check if Order exists
            IF EXISTS (SELECT 1 FROM [Customer].[Orders] WHERE OrderId = @OrderId)
            BEGIN
                -- UPDATE existing Order
                UPDATE [Customer].[Orders]
                SET 
                    OrderName = ISNULL(@OrderName, OrderName),
                    ProductId = ISNULL(@ProductId, ProductId),
                    PartnerId = ISNULL(@PartnerId, PartnerId),
                    VendorId = ISNULL(@VendorId, VendorId),
                    UserId = ISNULL(@UserId, UserId),
                    PaymentId = ISNULL(@FinalPaymentId, PaymentId),
                    OrderStatus = ISNULL(@OrderStatus, OrderStatus),
                    RiskLevel = ISNULL(@RiskLevel, RiskLevel),
                    IsBlocked = ISNULL(@IsBlocked, IsBlocked),
                    ModifiedDate = @CurrentDateTime,
                    RowStamp = @CurrentDateTime
                WHERE OrderId = @OrderId;
                
                SET @FinalOrderId = @OrderId;
            END
            ELSE
            BEGIN
                -- INSERT new Order with provided OrderId
                SET @FinalOrderId = @OrderId;
                
                INSERT INTO [Customer].[Orders]
                (
                    OrderId,
                    OrderName,
                    ProductId,
                    PartnerId,
                    VendorId,
                    UserId,
                    PaymentId,
                    OrderStatus,
                    RiskLevel,
                    IsBlocked,
                    CreatedDate,
                    RowStamp
                )
                VALUES
                (
                    @FinalOrderId,
                    @OrderName,
                    @ProductId,
                    @PartnerId,
                    @VendorId,
                    @UserId,
                    @FinalPaymentId,
                    @OrderStatus,
                    @RiskLevel,
                    ISNULL(@IsBlocked, 0),
                    @CurrentDateTime,
                    @CurrentDateTime
                );
            END
        END
        ELSE IF @OrderName IS NOT NULL
        BEGIN
            -- INSERT new Order with auto-generated OrderId
            SET @FinalOrderId = NEWID();
            
            INSERT INTO [Customer].[Orders]
            (
                OrderId,
                OrderName,
                ProductId,
                PartnerId,
                VendorId,
                UserId,
                PaymentId,
                OrderStatus,
                RiskLevel,
                IsBlocked,
                CreatedDate,
                RowStamp
            )
            VALUES
            (
                @FinalOrderId,
                @OrderName,
                @ProductId,
                @PartnerId,
                @VendorId,
                @UserId,
                @FinalPaymentId,
                @OrderStatus,
                @RiskLevel,
                ISNULL(@IsBlocked, 0),
                @CurrentDateTime,
                @CurrentDateTime
            );
        END
        
        COMMIT TRANSACTION;
        
        -- Return the IDs of inserted/updated records
        SELECT 
            @FinalOrderId AS OrderId,
            @FinalPaymentId AS PaymentId,
            'SUCCESS' AS Status,
            'Operation completed successfully' AS Message;
            
    END TRY
    BEGIN CATCH
        IF @@TRANCOUNT > 0
            ROLLBACK TRANSACTION;
            
        -- Return error information
        SELECT 
            NULL AS OrderId,
            NULL AS PaymentId,
            'ERROR' AS Status,
            ERROR_MESSAGE() AS Message,
            ERROR_NUMBER() AS ErrorNumber,
            ERROR_LINE() AS ErrorLine;
            
        THROW;
    END CATCH
END
GO
/****** Object:  StoredProcedure [dbo].[usp_CalculateAndUpdateBuddyScore]    Script Date: 15-02-2026 20:06:59 ******/
SET ANSI_NULLS ON
GO
SET QUOTED_IDENTIFIER ON
GO

CREATE PROCEDURE [dbo].[usp_CalculateAndUpdateBuddyScore]
    @VendorId UNIQUEIDENTIFIER,
    -- Configurable Weights (default values for Partners)
    @Weight_BehavioralIntegrity DECIMAL(5,2) = 25.00,
    @Weight_UsageConsistency DECIMAL(5,2) = 20.00,
    @Weight_DocumentConfidence DECIMAL(5,2) = 25.00,
    @Weight_DeliveryReliability DECIMAL(5,2) = 20.00,
    @Weight_YearsYield DECIMAL(5,2) = 10.00
AS
BEGIN
    SET NOCOUNT ON;
    
    BEGIN TRY
        BEGIN TRANSACTION;
        
        -- Variables for score calculation
        DECLARE @BehavioralIntegrity INT;
        DECLARE @UsageConsistency INT;
        DECLARE @DocumentConfidence INT;
        DECLARE @DeliveryReliability INT;
        DECLARE @YearsYield INT;
        DECLARE @TotalScore INT;
        DECLARE @TrustTier NVARCHAR(20);
        DECLARE @IsReliableTrustee BIT;
        DECLARE @EntityId UNIQUEIDENTIFIER;
        DECLARE @CurrentDateTime DATETIME2(7) = SYSDATETIME();
        
        -- Validate weights sum to 100
        IF (@Weight_BehavioralIntegrity + @Weight_UsageConsistency + 
            @Weight_DocumentConfidence + @Weight_DeliveryReliability + 
            @Weight_YearsYield) <> 100.00
        BEGIN
            RAISERROR('Component weights must sum to 100%%', 16, 1);
            RETURN;
        END
        
        -- Check if VendorId exists
        IF NOT EXISTS (SELECT 1 FROM [Vendor].[Vendors] WHERE VendorId = @VendorId)
        BEGIN
            RAISERROR('VendorId does not exist', 16, 1);
            RETURN;
        END
        
        -- Get EntityId for later use
        SELECT @EntityId = EntityId 
        FROM [Vendor].[Vendors] 
        WHERE VendorId = @VendorId;
        
        -----------------------------------------------------
        -- STEP 1 & 3: Calculate Total BuddyScore (0-100)
        -- with configurable component weightage
        -----------------------------------------------------
        
        -- Get current component scores from BuddyScore table
        -- If record doesn't exist, create one with default values
        IF NOT EXISTS (SELECT 1 FROM [Audit].[BuddyScore] WHERE VendorId = @VendorId)
        BEGIN
            INSERT INTO [Audit].[BuddyScore] (
                VendorId, TotalScore, TrustTier, 
                BehavioralIntegrity, UsageConsistency, DocumentConfidence,
                DeliveryReliability, YearsYield, IsReliableTrustee,
                LastCalculatedAt, CreatedDate, ModifiedDate, RowStamp
            )
            VALUES (
                @VendorId, 100, 'ELITE',
                25, 20, 25, 20, 10, 1,
                @CurrentDateTime, @CurrentDateTime, @CurrentDateTime, @CurrentDateTime
            );
        END
        
        -- Fetch component scores (each component is scored 0-100)
        SELECT 
            @BehavioralIntegrity = BehavioralIntegrity,
            @UsageConsistency = UsageConsistency,
            @DocumentConfidence = DocumentConfidence,
            @DeliveryReliability = DeliveryReliability,
            @YearsYield = YearsYield
        FROM [Audit].[BuddyScore]
        WHERE VendorId = @VendorId;
        
        -- Calculate weighted total score
        SET @TotalScore = CAST(
            ((@BehavioralIntegrity * @Weight_BehavioralIntegrity) +
             (@UsageConsistency * @Weight_UsageConsistency) +
             (@DocumentConfidence * @Weight_DocumentConfidence) +
             (@DeliveryReliability * @Weight_DeliveryReliability) +
             (@YearsYield * @Weight_YearsYield)) / 100.00
        AS INT);
        
        -- Ensure score is within bounds 0-100
        SET @TotalScore = CASE 
            WHEN @TotalScore < 0 THEN 0
            WHEN @TotalScore > 100 THEN 100
            ELSE @TotalScore
        END;
        
        -----------------------------------------------------
        -- STEP 2: Determine Trust Tier based on score
        -- and set IsReliableTrustee
        -----------------------------------------------------
        
        SET @TrustTier = CASE
            WHEN @TotalScore >= 85 THEN 'ELITE'      -- 85-100: Priority & fast-track
            WHEN @TotalScore >= 70 THEN 'HIGH'       -- 70-84: Auto-approved
            WHEN @TotalScore >= 50 THEN 'MEDIUM'     -- 50-69: Conditional approval
            WHEN @TotalScore >= 30 THEN 'LOW'        -- 30-49: Manual review mandatory
            ELSE 'BLOCKED'                            -- 0-29: Hard block
        END;
        
        -- Set IsReliableTrustee = 0 if score is less than 30
        SET @IsReliableTrustee = CASE 
            WHEN @TotalScore < 30 THEN 0 
            ELSE 1 
        END;
        
        -- Update BuddyScore table with calculated values
        UPDATE [Audit].[BuddyScore]
        SET 
            TotalScore = @TotalScore,
            TrustTier = @TrustTier,
            IsReliableTrustee = @IsReliableTrustee,
            LastCalculatedAt = @CurrentDateTime,
            ModifiedDate = @CurrentDateTime,
            RowStamp = @CurrentDateTime
        WHERE VendorId = @VendorId;
        
        -----------------------------------------------------
        -- STEP 4: If score < 30, update VendorApprovalDecision
        -- Set Decision = 'BLOCKED'
        -----------------------------------------------------
        
        IF @TotalScore < 30
        BEGIN
            UPDATE [Audit].[VendorApprovalDecisions]
            SET 
                Decision = 'BLOCKED',
                ModifiedDate = @CurrentDateTime,
                RowStamp = @CurrentDateTime
            WHERE VendorId = @VendorId;
        END
        
        -----------------------------------------------------
        -- STEP 5: If score < 30, update Vendor tables
        -- - Vendors.OnboardingStatus = 'BLOCKED'
        -- - Entity.IsBlacklisted = 1
        -----------------------------------------------------
        
        IF @TotalScore < 30
        BEGIN
            -- Update Vendor.Vendors - Set OnboardingStatus to BLOCKED
            UPDATE [Vendor].[Vendors]
            SET 
                OnboardingStatus = 'BLOCKED',
                IsAvailable = 0,
                ModifiedDate = @CurrentDateTime,
                RowStamp = @CurrentDateTime
            WHERE VendorId = @VendorId;
            
            -- Update Vendor.Entity - Set IsBlacklisted to 1
            UPDATE [Vendor].[Entity]
            SET 
                IsBlacklisted = 1,
                RiskLevel = 'HIGH',
                ModifiedDate = @CurrentDateTime,
                RowStamp = @CurrentDateTime
            WHERE EntityId = @EntityId;
        END
        
        COMMIT TRANSACTION;       
        
    END TRY
    BEGIN CATCH
        IF @@TRANCOUNT > 0
            ROLLBACK TRANSACTION;
            
        DECLARE @ErrorMessage NVARCHAR(4000) = ERROR_MESSAGE();
        DECLARE @ErrorSeverity INT = ERROR_SEVERITY();
        DECLARE @ErrorState INT = ERROR_STATE();
        
        RAISERROR(@ErrorMessage, @ErrorSeverity, @ErrorState);
    END CATCH
END
GO
/****** Object:  StoredProcedure [dbo].[usp_GetActiveCategories]    Script Date: 15-02-2026 20:06:59 ******/
SET ANSI_NULLS ON
GO
SET QUOTED_IDENTIFIER ON
GO

CREATE PROCEDURE [dbo].[usp_GetActiveCategories]
AS
BEGIN
    SET NOCOUNT ON;
    
    SELECT 
        CategoryId,
        CategoryName,
        RiskLevel,
        CreatedDate
    FROM [Audit].[Category] (NOLOCK)
    WHERE IsBlocked = 0
    ORDER BY CategoryName ASC;
END
GO
/****** Object:  StoredProcedure [dbo].[usp_GetDashboardStatistics]    Script Date: 15-02-2026 20:06:59 ******/
SET ANSI_NULLS ON
GO
SET QUOTED_IDENTIFIER ON
GO

CREATE PROCEDURE [dbo].[usp_GetDashboardStatistics]
AS
BEGIN
    SET NOCOUNT ON;

    -- Result Set 1: Total Counts
    SELECT 
        
        (SELECT COUNT(*) FROM [Vendor].[Vendors]) AS TotalVendors,
        (SELECT COUNT(*) FROM [Audit].[Category]) AS TotalCategories,
        (SELECT COUNT(*) FROM [Audit].[SubCategory]) AS TotalSubCategories;

    -- Result Set 2: Latest 5 Users (AdminUsers)
   

    -- Result Set 3: Latest 5 Vendors with Entity Names
    SELECT TOP 5
        v.VendorId,
        v.EntityId,
        e.EntityName,
        e.Country,
        e.State,
        e.City,
        v.PrimaryContactName,
        v.Phone,
        v.Email,
        v.OnboardingStatus,
        v.ServiceType,
        v.IsAvailable,
        v.WorkingDays,
        v.WorkingHours,
        v.CreatedDate,
        v.ModifiedDate
    FROM [Vendor].[Vendors] v
    INNER JOIN [Vendor].[Entity] e ON v.EntityId = e.EntityId
    ORDER BY v.CreatedDate DESC;

    -- Result Set 4: Latest 5 Categories
    SELECT TOP 5
        CategoryId,
        CategoryName,
        RiskLevel,
        IsBlocked,
        CreatedDate,
        ModifiedDate
    FROM [Audit].[Category]
    ORDER BY CreatedDate DESC;

    -- Result Set 5: Approval Mode Statistics (Count and Percentage)
    SELECT 
        ApprovalMode,
        COUNT(*) AS DecisionCount,
        CAST(COUNT(*) * 100.0 / SUM(COUNT(*)) OVER() AS DECIMAL(5,2)) AS Percentage
    FROM [Audit].[VendorApprovalDecisions]
    WHERE ApprovalMode IS NOT NULL
    GROUP BY ApprovalMode
    ORDER BY DecisionCount DESC;

    -- Result Set 6: Additional Approval Statistics by Decision Type
    SELECT 
        Decision,
        ApprovalMode,
        COUNT(*) AS Count,
        CAST(COUNT(*) * 100.0 / SUM(COUNT(*)) OVER() AS DECIMAL(5,2)) AS PercentageOfTotal
    FROM [Audit].[VendorApprovalDecisions]
    WHERE Decision IS NOT NULL AND ApprovalMode IS NOT NULL
    GROUP BY Decision, ApprovalMode
    ORDER BY Decision, ApprovalMode;

END
GO
/****** Object:  StoredProcedure [dbo].[usp_GetOrdersByProductName]    Script Date: 15-02-2026 20:06:59 ******/
SET ANSI_NULLS ON
GO
SET QUOTED_IDENTIFIER ON
GO
CREATE PROCEDURE [dbo].[usp_GetOrdersByProductName]
    @ProductName VARCHAR(200), @VendorId uniqueidentifier,@OrderId uniqueidentifier
AS
BEGIN
    SET NOCOUNT ON;
		If @VendorId IS NULL AND @OrderId IS NULL AND @ProductName IS NOT NULL
		BEGIN
			Select 
				ET.EntityName,UR.UserId,PR.ProductName,VP.ProductPricing,VP.Tax,VP.SurgeCharge ,PY.PaymentStatus,PY.PaymentMode
			from [Customer].[Orders] OD (NOLOCK)
			JOIN [Customer].[Users] UR (NOLOCK) ON UR.UserId = OD.UserId
			JOIN [Audit].[Product] PR (NOLOCK) ON PR.ProductId = OD.ProductId
			JOIN [Vendor].[Vendors] VR (NOLOCK) ON VR.VendorId = OD.VendorId
			JOIN [Vendor].[Entity] ET (NOLOCK) ON ET.EntityId = VR.EntityId
			JOIN [Vendor].[VendorProduct] VP (NOLOCK) ON VP.VendorId = VR.VendorId
			JOIN [Customer].[Payments] PY (NOLOCK) ON PY.PaymentId = OD.PaymentId 
			Where PR.ProductName = @ProductName and OD.IsBlocked = 0 
		END
		ELSE IF @VendorId IS NOT NULL AND @OrderId IS NULL AND @ProductName IS NOT NULL
		BEGIN
			Select 
				ET.EntityName,UR.UserId,PR.ProductName,VP.ProductPricing,VP.Tax,VP.SurgeCharge ,PY.PaymentStatus,PY.PaymentMode
			from [Customer].[Orders] OD (NOLOCK)
			JOIN [Customer].[Users] UR (NOLOCK) ON UR.UserId = OD.UserId
			JOIN [Audit].[Product] PR (NOLOCK) ON PR.ProductId = OD.ProductId
			JOIN [Vendor].[Vendors] VR (NOLOCK) ON VR.VendorId = OD.VendorId
			JOIN [Vendor].[Entity] ET (NOLOCK) ON ET.EntityId = VR.EntityId
			JOIN [Vendor].[VendorProduct] VP (NOLOCK) ON VP.VendorId = VR.VendorId
			JOIN [Customer].[Payments] PY (NOLOCK) ON PY.PaymentId = OD.PaymentId 
			Where PR.ProductName = @ProductName and OD.IsBlocked = 0  AND VR.VendorId=@VendorId
		END
		ELSE IF @VendorId IS NOT NULL AND @OrderId IS NOT NULL AND @ProductName IS NULL
		BEGIN
			Select 
				ET.EntityName,UR.UserId,PR.ProductName,VP.ProductPricing,VP.Tax,VP.SurgeCharge,PY.PaymentStatus,PY.PaymentMode 
			from [Customer].[Orders] OD (NOLOCK)
			JOIN [Customer].[Users] UR (NOLOCK) ON UR.UserId = OD.UserId
			JOIN [Audit].[Product] PR (NOLOCK) ON PR.ProductId = OD.ProductId
			JOIN [Vendor].[Vendors] VR (NOLOCK) ON VR.VendorId = OD.VendorId
			JOIN [Vendor].[Entity] ET (NOLOCK) ON ET.EntityId = VR.EntityId
			JOIN [Vendor].[VendorProduct] VP (NOLOCK) ON VP.VendorId = VR.VendorId
			JOIN [Customer].[Payments] PY (NOLOCK) ON PY.PaymentId = OD.PaymentId 
			Where OD.IsBlocked = 0  AND VR.VendorId=@VendorId AND OD.OrderId=@OrderId
		END
		ELSE IF @VendorId IS NOT NULL AND @OrderId IS NOT NULL AND @ProductName IS NOT NULL
		BEGIN
			Select 
				ET.EntityName,UR.UserId,PR.ProductName,VP.ProductPricing,VP.Tax,VP.SurgeCharge,PY.PaymentStatus,PY.PaymentMode
			from [Customer].[Orders] OD (NOLOCK)
			JOIN [Customer].[Users] UR (NOLOCK) ON UR.UserId = OD.UserId
			JOIN [Audit].[Product] PR (NOLOCK) ON PR.ProductId = OD.ProductId
			JOIN [Vendor].[Vendors] VR (NOLOCK) ON VR.VendorId = OD.VendorId
			JOIN [Vendor].[Entity] ET (NOLOCK) ON ET.EntityId = VR.EntityId
			JOIN [Vendor].[VendorProduct] VP (NOLOCK) ON VP.VendorId = VR.VendorId
			JOIN [Customer].[Payments] PY (NOLOCK) ON PY.PaymentId = OD.PaymentId 
			Where PR.ProductName = @ProductName and OD.IsBlocked = 0  AND VR.VendorId=@VendorId AND OD.OrderId=@OrderId
		END
END
GO
/****** Object:  StoredProcedure [dbo].[usp_GetVendorProductsByVoiceCommand]    Script Date: 15-02-2026 20:06:59 ******/
SET ANSI_NULLS ON
GO
SET QUOTED_IDENTIFIER ON
GO

CREATE PROCEDURE [dbo].[usp_GetVendorProductsByVoiceCommand]
    @Categories NVARCHAR(500) = NULL,          -- Comma-separated category names
    @SubCategories NVARCHAR(3000) = NULL,      -- Comma-separated subcategory names
    @ProductNames NVARCHAR(500) = NULL,        -- Comma-separated product names
    @Day NVARCHAR(50) = NULL,                  -- Working day filter
    @HourTime NVARCHAR(50) = NULL             -- Working hour filter
    
AS
BEGIN
    SET NOCOUNT ON;
    SET TRANSACTION ISOLATION LEVEL READ UNCOMMITTED;

    BEGIN TRY
        -- Parse comma-separated values into temp tables
        -- Categories
        CREATE TABLE #Categories (CategoryName NVARCHAR(200));
        IF @Categories IS NOT NULL AND LEN(LTRIM(RTRIM(@Categories))) > 0
        BEGIN
            INSERT INTO #Categories (CategoryName)
            SELECT LTRIM(RTRIM(value)) 
            FROM STRING_SPLIT(@Categories, ',')
            WHERE LEN(LTRIM(RTRIM(value))) > 0;
        END

        -- SubCategories
        CREATE TABLE #SubCategories (SubCategoryName NVARCHAR(200));
        IF @SubCategories IS NOT NULL AND LEN(LTRIM(RTRIM(@SubCategories))) > 0
        BEGIN
            INSERT INTO #SubCategories (SubCategoryName)
            SELECT LTRIM(RTRIM(value)) 
            FROM STRING_SPLIT(@SubCategories, ',')
            WHERE LEN(LTRIM(RTRIM(value))) > 0;
        END

        -- Products
        CREATE TABLE #Products (ProductName NVARCHAR(200));
        IF @ProductNames IS NOT NULL AND LEN(LTRIM(RTRIM(@ProductNames))) > 0
        BEGIN
            INSERT INTO #Products (ProductName)
            SELECT LTRIM(RTRIM(value)) 
            FROM STRING_SPLIT(@ProductNames, ',')
            WHERE LEN(LTRIM(RTRIM(value))) > 0;
        END

        

        -- Get total count for pagination metadata
        DECLARE @TotalCount INT;

        SELECT @TotalCount = COUNT(*)
        FROM Vendor.Entity ET
        INNER JOIN Vendor.Vendors VD ON VD.EntityId = ET.EntityId
        INNER JOIN [Vendor].[VendorProduct] VP ON VP.[VendorId] = VD.VendorId
        INNER JOIN [Audit].[Product] PD ON VP.[ProductId] = PD.[ProductId]
        INNER JOIN [Audit].[Category] CT ON CT.[CategoryId] = VD.[CategoryId]
        INNER JOIN [Audit].[SubCategory] SCT ON SCT.[SubCategoryId] = VD.[SubCategoryId]
        INNER JOIN [Audit].[UserRating] UR ON UR.[VendorId] = VD.VendorId AND UR.[ProductId] = VP.[ProductId]
        INNER JOIN [Audit].[BuddyScore] BS ON BS.VendorId = VD.VendorId
        WHERE 
            (NOT EXISTS (SELECT 1 FROM #Categories) OR CT.CategoryName IN (SELECT CategoryName FROM #Categories))
            AND CT.IsBlocked = 0
            AND (NOT EXISTS (SELECT 1 FROM #SubCategories) OR SCT.SubCategoryName IN (SELECT SubCategoryName FROM #SubCategories))
            AND SCT.IsBlocked = 0
            AND (NOT EXISTS (SELECT 1 FROM #Products) OR PD.ProductName IN (SELECT ProductName FROM #Products))
            AND PD.IsBlocked = 0
            AND VD.IsAvailable = 1
            AND VP.[IsProductServiceable] = 1 
            AND VP.[IsAvailable] = 1
            AND (@Day IS NULL OR VD.[WorkingDays] LIKE @Day + '%')
            AND (@HourTime IS NULL OR VD.[WorkingHours] LIKE @HourTime + '%')
            AND BS.[IsReliableTrustee] = 1;

        -- Main query with pagination and dynamic sorting
        SELECT 
            ET.EntityId,
            ET.EntityName,
            ET.[Address],
           
            VD.VendorId,
            VD.[ServiceType],
            VD.[WorkingDays],
            VD.[WorkingHours],
           
            PD.ProductId,
            PD.ProductName,
            CT.CategoryName,            
            SCT.SubCategoryName,
            UR.[VendorRating],
            UR.[ProductRating]
           
        FROM Vendor.Entity ET
        INNER JOIN Vendor.Vendors VD ON VD.EntityId = ET.EntityId
        INNER JOIN [Vendor].[VendorProduct] VP ON VP.[VendorId] = VD.VendorId
        INNER JOIN [Audit].[Product] PD ON VP.[ProductId] = PD.[ProductId]
        INNER JOIN [Audit].[Category] CT ON CT.[CategoryId] = VD.[CategoryId]
        INNER JOIN [Audit].[SubCategory] SCT ON SCT.[SubCategoryId] = VD.[SubCategoryId]
        INNER JOIN [Audit].[UserRating] UR ON UR.[VendorId] = VD.VendorId AND UR.[ProductId] = VP.[ProductId]
        INNER JOIN [Audit].[BuddyScore] BS ON BS.VendorId = VD.VendorId
        WHERE 
            (NOT EXISTS (SELECT 1 FROM #Categories) OR CT.CategoryName IN (SELECT CategoryName FROM #Categories))
            AND CT.IsBlocked = 0
            AND (NOT EXISTS (SELECT 1 FROM #SubCategories) OR SCT.SubCategoryName IN (SELECT SubCategoryName FROM #SubCategories))
            AND SCT.IsBlocked = 0
            AND (NOT EXISTS (SELECT 1 FROM #Products) OR PD.ProductName IN (SELECT ProductName FROM #Products))
            AND PD.IsBlocked = 0
            AND VD.IsAvailable = 1
            AND VP.[IsProductServiceable] = 1 
            AND VP.[IsAvailable] = 1
            AND (@Day IS NULL OR VD.[WorkingDays] LIKE @Day + '%')
            AND (@HourTime IS NULL OR VD.[WorkingHours] LIKE @HourTime + '%')
            AND BS.[IsReliableTrustee] = 1
        ORDER BY             
            UR.[VendorRating] DESC,
            UR.ProductRating DESC
        

        -- Cleanup temp tables
        DROP TABLE #Categories;
        DROP TABLE #SubCategories;
        DROP TABLE #Products;

    END TRY
    BEGIN CATCH
        -- Error handling
        DECLARE @ErrorMessage NVARCHAR(4000) = ERROR_MESSAGE();
        DECLARE @ErrorSeverity INT = ERROR_SEVERITY();
        DECLARE @ErrorState INT = ERROR_STATE();
        DECLARE @ErrorLine INT = ERROR_LINE();
        DECLARE @ErrorProcedure NVARCHAR(200) = ERROR_PROCEDURE();       
        -- Re-throw the error
        RAISERROR(@ErrorMessage, @ErrorSeverity, @ErrorState);
    END CATCH
END
GO
/****** Object:  StoredProcedure [dbo].[usp_UpdateVendorOrdersStatus]    Script Date: 15-02-2026 20:06:59 ******/
SET ANSI_NULLS ON
GO
SET QUOTED_IDENTIFIER ON
GO
CREATE PROCEDURE [dbo].[usp_UpdateVendorOrdersStatus]
    @OrderId uniqueidentifier, @OrderStatus NVARCHAR(15)
AS
BEGIN
    SET NOCOUNT ON;
Update [Customer].[Orders] 
SET [OrderStatus] = @OrderStatus
where OrderId = @OrderId

END
GO
/****** Object:  StoredProcedure [Vendor].[usp_GetPartnerInvoice]    Script Date: 15-02-2026 20:06:59 ******/
SET ANSI_NULLS ON
GO
SET QUOTED_IDENTIFIER ON
GO
CREATE PROCEDURE [Vendor].[usp_GetPartnerInvoice]
    @VendorId uniqueidentifier, @EntityId uniqueidentifier, @SubscriptionId uniqueidentifier
AS
BEGIN
    SET NOCOUNT ON;
Declare @Days INT;
SELECT 
	VD.VendorId,VD.PrimaryContactName,VD.CreatedDate,VD.Email,VD.Phone,
	ET.Address,ET.EntityName,ET.Country,ET.State,ET.City,VS.OrderId,
	VS.PlanType,VS.VendorSubscriptionId,VP.Gateway,VP.Amount,VP.PaymentStatus,
	VP.VendorPaymentId,CT.CategoryName
FROM 
[Audit].[VendorSubscriptions] VS(NOLOCK)
JOIN [Audit].[VendorPayments] VP(NOLOCK) ON VS.VendorSubscriptionId=VP.SubscriptionId
JOIN Vendor.Vendors VD(NOLOCK) ON VD.VendorId=VS.VendorId
JOIN Vendor.Entity ET(NOLOCK) ON ET.EntityId=VD.EntityId
JOIN Audit.Category CT(NOLOCk) ON CT.CategoryId=VD.CategoryId
WHERE VD.VendorId=@VendorId AND ET.EntityId=@EntityId AND VS.VendorSubscriptionId=@SubscriptionId
END
GO
/****** Object:  StoredProcedure [Vendor].[usp_GetVendorByPhone]    Script Date: 15-02-2026 20:06:59 ******/
SET ANSI_NULLS ON
GO
SET QUOTED_IDENTIFIER ON
GO
CREATE PROCEDURE [Vendor].[usp_GetVendorByPhone]
    @Phone nvarchar(20)
AS
BEGIN

	   SELECT 
	   TOP 1
            ET.EntityId,
            ET.EntityName,
            ET.[Address],
			VD.Email,
			VD.PrimaryContactName,
			VD.Phone,
            VD.VendorId,
            VD.[ServiceType],
            VD.[WorkingDays],
            VD.[WorkingHours],
            PD.ProductId AS  ProductId,
            PD.ProductName AS ProductName,
            CT.CategoryName,            
            SCT.SubCategoryName,
            UR.VendorRating AS VendorRating,
            UR.ProductRating AS [ProductRating],
			VPY.SubscriptionId,
			VS.PlanType,
			VPY.Amount,
			VPY.PaymentStatus,
			VPY.Currency,
			VPY.Gateway,
			VS.CreatedDate AS SubscribeDate,
			CAST(VD.IsAvailable AS BIT) AS OnBoarded
        FROM Vendor.Entity ET
       INNER JOIN Vendor.Vendors VD ON VD.EntityId = ET.EntityId 
       LEFT JOIN [Vendor].[VendorProduct] VP ON VP.[VendorId] = VD.VendorId
       LEFT JOIN [Audit].[Product] PD ON VP.[ProductId] = PD.[ProductId]
        INNER JOIN [Audit].[Category] CT ON CT.[CategoryId] = VD.[CategoryId]
        INNER JOIN [Audit].[SubCategory] SCT ON SCT.[SubCategoryId] = VD.[SubCategoryId]
        LEFT JOIN [Audit].[UserRating] UR ON UR.[VendorId] = VD.VendorId AND UR.[ProductId] = VP.[ProductId]
		LEFT JOIN Audit.VendorSubscriptions VS ON VS.VendorId=VD.VendorId
		LEFT JOIN Audit.VendorPayments VPY ON VS.VendorSubscriptionId=VPY.SubscriptionId
		LEFT JOIN Audit.VendorApprovalDecisions VAD ON VAD.VendorId=VD.VendorId
		LEFT JOIN Audit.BuddyScore BS ON BS.VendorId=VD.VendorId
		WHERE (VD.Phone=@Phone OR VD.Phone = '+91'+@Phone) AND VD.IsAvailable=1 AND ET.IsBlacklisted=0
		--AND VP.IsProductServiceable=1
		--AND VD.IsAvailable=1 AND VD.IsAvailable=1 AND VD.OnboardingStatus<>'BLOCKED'
		--AND CT.IsBlocked=0 AND SCT.IsBlocked=0 AND PD.IsBlocked=0 AND VAD.Decision<>'BLOCKED'
		--AND BS.IsReliableTrustee=1 AND ET.IsBlacklisted=0
END
GO
/****** Object:  StoredProcedure [Vendor].[usp_GetVendorEarning]    Script Date: 15-02-2026 20:06:59 ******/
SET ANSI_NULLS ON
GO
SET QUOTED_IDENTIFIER ON
GO
CREATE PROCEDURE [Vendor].[usp_GetVendorEarning]
    @VendorId uniqueidentifier, @PeriodType NVARCHAR(20)
AS
BEGIN
    SET NOCOUNT ON;
Declare @Days INT;
Select @Days = (CASE 
WHEN @PeriodType = 'TODAY' THEN 0
WHEN @PeriodType = 'WEEKLY' THEN 7
WHEN @PeriodType = 'MONTHLY' THEN 30
WHEN @PeriodType = 'QUATERLY' THEN 90
WHEN @PeriodType = 'HALF YEARLY' THEN 180
WHEN @PeriodType = 'YEARLY' THEN 365
END) 

Select SUM(PY.Amount) from Customer.Orders OD (NOLOCK)
JOIN [Customer].[Payments] PY (NOLOCK) ON OD.PaymentId = PY.PaymentId
where VendorId = @VendorId AND @Days >= DATEDIFF(DAY,CAST(GETDATE() AS DATE),CAST(OD.ModifiedDate AS DATE))

END
GO
/****** Object:  StoredProcedure [Vendor].[usp_GetVendorLiveOrders]    Script Date: 15-02-2026 20:06:59 ******/
SET ANSI_NULLS ON
GO
SET QUOTED_IDENTIFIER ON
GO
CREATE PROCEDURE [Vendor].[usp_GetVendorLiveOrders]
    @VendorId uniqueidentifier
AS
BEGIN
    SET NOCOUNT ON;
SELECT VD.VendorId,OrderId,OrderName,OD.[OrderStatus],PR.ProductName,VP.ProductPricing,PY.PaymentMode from [Customer].[Orders] OD (NOLOCK)
JOIN [Vendor].[Vendors] VD (NOLOCK) ON VD.VendorId = OD.VendorId
JOIN [Audit].[Product] PR (NOLOCK) ON PR.ProductId = OD.ProductId
JOIN [Vendor].[VendorProduct] VP (NOLOCK) ON VP.VendorId = OD.VendorId
JOIN [Customer].[Payments] PY (NOLOCK) ON PY.PaymentId = OD.PaymentId
where OD.VendorId = @VendorId AND [OrderStatus] NOT IN ('Completed','Cancelled');
END
GO
/****** Object:  StoredProcedure [Vendor].[usp_GetVendorProfileDetails]    Script Date: 15-02-2026 20:06:59 ******/
SET ANSI_NULLS ON
GO
SET QUOTED_IDENTIFIER ON
GO
CREATE PROCEDURE [Vendor].[usp_GetVendorProfileDetails]
    @VendorId uniqueidentifier, @EntityId uniqueidentifier
AS
BEGIN

	   SELECT 
            ET.EntityId,
            ET.EntityName,
            ET.[Address],
			VD.Email,
			VD.PrimaryContactName,
			VD.Phone,
            VD.VendorId,
            VD.[ServiceType],
            VD.[WorkingDays],
            VD.[WorkingHours],
            PD.ProductId,
            PD.ProductName,
            CT.CategoryName,            
            SCT.SubCategoryName,
            UR.[VendorRating],
            UR.[ProductRating]

        FROM Vendor.Entity ET
        INNER JOIN Vendor.Vendors VD ON VD.EntityId = ET.EntityId
        INNER JOIN [Vendor].[VendorProduct] VP ON VP.[VendorId] = VD.VendorId
        INNER JOIN [Audit].[Product] PD ON VP.[ProductId] = PD.[ProductId]
        INNER JOIN [Audit].[Category] CT ON CT.[CategoryId] = VD.[CategoryId]
        INNER JOIN [Audit].[SubCategory] SCT ON SCT.[SubCategoryId] = VD.[SubCategoryId]
        INNER JOIN [Audit].[UserRating] UR ON UR.[VendorId] = VD.VendorId AND UR.[ProductId] = VP.[ProductId]
		INNER JOIN Audit.VendorApprovalDecisions VAD ON VAD.VendorId=VD.VendorId
		INNER JOIN Audit.BuddyScore BS ON BS.VendorId=VD.VendorId
		WHERE VD.VendorId=@VendorId AND VD.EntityId=@EntityId AND VP.IsProductServiceable=1
		AND VD.IsAvailable=1 AND VD.IsAvailable=1 AND VD.OnboardingStatus<>'BLOCKED'
		AND CT.IsBlocked=0 AND SCT.IsBlocked=0 AND PD.IsBlocked=0 AND VAD.Decision<>'BLOCKED'
		AND BS.IsReliableTrustee=1 AND ET.IsBlacklisted=0
END
GO
/****** Object:  StoredProcedure [Vendor].[usp_ManageVendorCategory]    Script Date: 15-02-2026 20:06:59 ******/
SET ANSI_NULLS ON
GO
SET QUOTED_IDENTIFIER ON
GO
CREATE   PROCEDURE [Vendor].[usp_ManageVendorCategory]
    @VendorId UNIQUEIDENTIFIER,
    @CategoryName NVARCHAR(150),
	@CategoryId UNIQUEIDENTIFIER,
	@SubCategoryId UNIQUEIDENTIFIER,
    @SubCategoryName NVARCHAR(150),
	@PrimaryContactName NVARCHAR(100) =NULL,
	@Phone NVARCHAR(20)= NULL,
	@Email NVARCHAR(100)=NULL,
	@EntityId UniqueIDentifier,
	@WorkingDays VARCHAR(200) NULL,
	@WorkingHours VARCHAR(20) NULL,
	@ServiceType NVARCHAR(15),
	@EntityType NVARCHAR(10),
    @Action NVARCHAR(20) = 'ADD', -- ADD, WITHDRAW, ADD_PRODUCT, DEACTIVATE_PRODUCT
    @ResultMessage NVARCHAR(500) OUTPUT
AS
BEGIN
    SET NOCOUNT ON;
    
    BEGIN TRY
        BEGIN TRANSACTION;
        
        DECLARE @IsCategoryBlocked BIT;
        DECLARE @IsSubCategoryBlocked BIT;
        DECLARE @IsProductBlocked BIT;
        DECLARE @ProductRiskLevel NVARCHAR(20);
        DECLARE @ExistingVendorProductId UNIQUEIDENTIFIER;
        
        -----------------------------------------------------------------
        -- Step 1: Check Category availability (not blocked)
        -----------------------------------------------------------------
		IF @CategoryId IS NOT NULL
		BEGIN
        SELECT 
            @CategoryId = CategoryId,
            @IsCategoryBlocked = IsBlocked
        FROM [Audit].[Category]
        WHERE CategoryName = @CategoryId;
		END
		ELSE 
		BEGIN
        SELECT 
            @CategoryId = CategoryId,
            @IsCategoryBlocked = IsBlocked
        FROM [Audit].[Category]
        WHERE CategoryName = @CategoryName;
		END
        IF @CategoryId IS NULL
        BEGIN
            SET @ResultMessage = 'Error: Category not found.';
            ROLLBACK TRANSACTION;
            RETURN -1;
        END
        
        IF @IsCategoryBlocked = 1
        BEGIN
            SET @ResultMessage = 'Error: Category is blocked.';
            ROLLBACK TRANSACTION;
            RETURN -2;
        END
        
        -----------------------------------------------------------------
        -- Step 1: Check SubCategory availability (not blocked)
        -----------------------------------------------------------------
		IF @SubCategoryId IS NOT NULL
		BEGIN
        SELECT 
            @SubCategoryId = SubCategoryId,
            @IsSubCategoryBlocked = IsBlocked
        FROM [Audit].[SubCategory]
        WHERE SubCategoryName = @SubCategoryId 
          AND CategoryId = @CategoryId;
		END
		ELSE BEGIN
			SELECT 
				@SubCategoryId = SubCategoryId,
				@IsSubCategoryBlocked = IsBlocked
			FROM [Audit].[SubCategory]
			WHERE SubCategoryName = @SubCategoryName 
			  AND CategoryId = @CategoryId;
		END
        
        IF @SubCategoryId IS NULL
        BEGIN
            SET @ResultMessage = 'Error: SubCategory not found under the specified Category.';
            ROLLBACK TRANSACTION;
            RETURN -3;
        END
        
        IF @IsSubCategoryBlocked = 1
        BEGIN
            SET @ResultMessage = 'Error: SubCategory is blocked.';
            ROLLBACK TRANSACTION;
            RETURN -4;
        END
		Declare @IsVendorCategoryAddedOrUpdated BIT=0;
        -----------------------------------------------------------------
        -- Action: ADD - Add Category/SubCategory to Vendor
        -----------------------------------------------------------------
        IF @Action = 'ADD'
        BEGIN
            -- Step 3: Check if vendor already services this category/subcategory
            IF EXISTS (
                SELECT 1 FROM [Vendor].[Vendors]
                WHERE VendorId = @VendorId 
                  AND CategoryId = @CategoryId 
                  AND SubCategoryId = @SubCategoryId
				  AND EntityId= @EntityId
                  AND IsAvailable = 0
            )
            BEGIN
				
				-- Update vendor with category/subcategory, IsAvailable = 1 (default)
				UPDATE [Vendor].[Vendors]
				SET 
					IsAvailable = 1,
					ModifiedDate = SYSDATETIME(),
					RowStamp = SYSDATETIME()
				WHERE VendorId = @VendorId AND @EntityId=EntityId AND CategoryId=@CategoryId AND SubCategoryId=@SubCategoryId;

				IF @@ROWCOUNT=1
				BEGIN
					SET @IsVendorCategoryAddedOrUpdated=1
				END
            END
            IF NOT EXISTS (
                SELECT 1 FROM [Vendor].[Vendors]
                WHERE VendorId = @VendorId 
                  AND CategoryId = @CategoryId 
                  AND SubCategoryId = @SubCategoryId
                  AND IsAvailable = 1
            )
            BEGIN
                INSERT INTO Vendor.Vendors
				(VendorId,EntityId,PrimaryContactName,Phone,Email,CategoryId,SubCategoryId,OnboardingStatus,
				CreatedDate,ModifiedDate,WorkingDays,WorkingHours,ServiceType,ServiceStatusProvision,IsAvailable,RowStamp)
				SELECT 
					@VendorId,@EntityId,@PrimaryContactName,@Phone,@Email,@CategoryId,@SubCategoryId,'SUBMITTED', SYSDATETIME(),SYSDATETIME()
					,@WorkingDays,@WorkingHours,@ServiceType,NULL,1,SYSDATETIME()

				IF @@ROWCOUNT=1
				BEGIN
					SET @IsVendorCategoryAddedOrUpdated=1;
				END

            END
			IF @IsVendorCategoryAddedOrUpdated=1 
			BEGIN
				INSERT INTO [Audit].[VendorApprovalDecisions]
					([DecisionId]
					,[VendorId]
					,[CategoryId]
					,[SubCategoryId]
					,[Decision]
					,[ReasonCodes]
					,[CreatedDate]
					,[ModifiedDate]
					,[ApprovalMode]
					,[EntityType])
				VALUES
				(
					NEWID()
					,@VendorId
					,@CategoryId
					,@SubCategoryId
					,'PENDING'
					,NULL
					,SYSDATETIME()
					,SYSDATETIME()
					,'MANUAL'
					,@EntityType
				 )
            END
            SET @ResultMessage = 'Success: Vendor Category/SubCategory added successfully.';
        END
        
        -----------------------------------------------------------------
        -- Action: WITHDRAW - Vendor withdraws from Category/SubCategory
        -----------------------------------------------------------------
        ELSE IF @Action = 'WITHDRAW'
        BEGIN
            -- Step 4: Set vendor IsAvailable = 0
            UPDATE [Vendor].[Vendors]
            SET 
                IsAvailable = 0,
                ModifiedDate = SYSDATETIME(),
                RowStamp = SYSDATETIME()
            WHERE VendorId = @VendorId 
              AND CategoryId = @CategoryId 
              AND SubCategoryId = @SubCategoryId;
            
            IF @@ROWCOUNT = 0
            BEGIN
                SET @ResultMessage = 'Error: Vendor is not servicing this Category/SubCategory.';
                ROLLBACK TRANSACTION;
                RETURN -6;
            END
            
            -- Step 6: Deactivate all products for this vendor
            UPDATE [Vendor].[VendorProduct]
            SET 
                IsAvailable = 0,
                IsProductServiceable = 0,
                ModifiedDate = SYSDATETIME(),
                RowStamp = SYSDATETIME()
			FROM Vendor.VendorProduct VP(NOLOCK)
			JOIN Vendor.Vendors VD(NOLOCK) ON VP.VendorId=VD.VendorId
			JOIN Audit.Product PD(NOLOCK) ON VP.ProductId=PD.ProductId
            WHERE VP.VendorId = @VendorId AND VD.CategoryId=@CategoryId AND VD.SubCategoryId=@SubCategoryId ;
            
            SET @ResultMessage = 'Success: Vendor withdrawn from Category/SubCategory. All products deactivated.';
        END
        
        COMMIT TRANSACTION;
        RETURN 0;
        
    END TRY
    BEGIN CATCH
        IF @@TRANCOUNT > 0
            ROLLBACK TRANSACTION;
            
        SET @ResultMessage = 'Error: ' + ERROR_MESSAGE();
        RETURN -100;
    END CATCH
END
GO
/****** Object:  StoredProcedure [Vendor].[usp_ManageVendorProduct]    Script Date: 15-02-2026 20:06:59 ******/
SET ANSI_NULLS ON
GO
SET QUOTED_IDENTIFIER ON
GO
CREATE   PROCEDURE [Vendor].[usp_ManageVendorProduct]
    @VendorId UNIQUEIDENTIFIER,
    @ProductId UNIQUEIDENTIFIER,
    @ProductPricing DECIMAL(12, 2) = NULL,
    @SurgeCharge DECIMAL(12, 2) = NULL,
    @Tax DECIMAL(12, 2) = NULL,
    @IsAvailable BIT = 1,
    @IsProductServiceable BIT = 1,
    @Action NVARCHAR(20) = 'UPSERT', -- UPSERT, DEACTIVATE, UPDATE_AVAILABILITY
    @ResultMessage NVARCHAR(500) OUTPUT
AS
BEGIN
    SET NOCOUNT ON;
    
    BEGIN TRY
        BEGIN TRANSACTION;
        
        --DECLARE @ProductId UNIQUEIDENTIFIER;
        DECLARE @IsBlocked BIT;
        DECLARE @RiskLevel NVARCHAR(20);
        DECLARE @ExistingVendorProductId UNIQUEIDENTIFIER;
        
        -----------------------------------------------------------------
        -- Step 1: Check if product exists and is not blocked
        -----------------------------------------------------------------
        SELECT 
            @ProductId = ProductId,
            @IsBlocked = IsBlocked,
            @RiskLevel = RiskLevel
        FROM [Audit].[Product]
        WHERE ProductId = @ProductId;
        
        -- Validate product exists
        IF @ProductId IS NULL
        BEGIN
            SET @ResultMessage = 'Error: Product not found with the specified name.';
            ROLLBACK TRANSACTION;
            RETURN -1;
        END
        
        -- Check if product is blocked
        IF @IsBlocked = 1
        BEGIN
            SET @ResultMessage = 'Error: Product is blocked and cannot be added to vendor catalog.';
            ROLLBACK TRANSACTION;
            RETURN -2;
        END
        
        -----------------------------------------------------------------
        -- Step 2: Check if product already exists for this vendor
        -----------------------------------------------------------------
        SELECT @ExistingVendorProductId = VendorProductId
        FROM [Vendor].[VendorProduct]
        WHERE VendorId = @VendorId AND ProductId = @ProductId;
        
        -----------------------------------------------------------------
        -- Step 3-6: Process based on Action type
        -----------------------------------------------------------------
        
        -- Action: DEACTIVATE - Set IsProductServiceable = 0
        IF @Action = 'DEACTIVATE'
        BEGIN
            IF @ExistingVendorProductId IS NULL
            BEGIN
                SET @ResultMessage = 'Error: Vendor product not found. Cannot deactivate.';
                ROLLBACK TRANSACTION;
                RETURN -3;
            END
            
            UPDATE [Vendor].[VendorProduct]
            SET 
                IsProductServiceable = 0,
                ModifiedDate = SYSDATETIME(),
                RowStamp = SYSDATETIME()
            WHERE VendorProductId = @ExistingVendorProductId;
            
            SET @ResultMessage = 'Success: Product deactivated successfully.';
        END
        
        -- Action: UPDATE_AVAILABILITY - Update only availability flags
        ELSE IF @Action = 'UPDATE_AVAILABILITY'
        BEGIN
            IF @ExistingVendorProductId IS NULL
            BEGIN
                SET @ResultMessage = 'Error: Vendor product not found. Cannot update availability.';
                ROLLBACK TRANSACTION;
                RETURN -3;
            END
            
            UPDATE [Vendor].[VendorProduct]
            SET 
                IsAvailable = @IsAvailable,
                IsProductServiceable = @IsProductServiceable,
                ModifiedDate = SYSDATETIME(),
                RowStamp = SYSDATETIME()
            WHERE VendorProductId = @ExistingVendorProductId;
            
            SET @ResultMessage = 'Success: Product availability updated successfully.';
        END
        
        -- Action: UPSERT (Default) - Create or Update full record
        ELSE IF @Action = 'UPSERT'
        BEGIN
            IF @ExistingVendorProductId IS NOT NULL
            BEGIN
                -- Update existing record
                UPDATE [Vendor].[VendorProduct]
                SET 
                    ProductPricing = ISNULL(@ProductPricing, ProductPricing),
                    SurgeCharge = ISNULL(@SurgeCharge, SurgeCharge),
                    Tax = ISNULL(@Tax, Tax),
                    IsAvailable = @IsAvailable,
                    IsProductServiceable = @IsProductServiceable,
                    RiskLevel = @RiskLevel,
                    ModifiedDate = SYSDATETIME(),
                    RowStamp = SYSDATETIME()
                WHERE VendorProductId = @ExistingVendorProductId;
                
                SET @ResultMessage = 'Success: Vendor product updated successfully.';
            END
            ELSE
            BEGIN
                -- Step 5: Create new record with defaults (IsAvailable=1, IsProductServiceable=1)
                INSERT INTO [Vendor].[VendorProduct]
                (
                    VendorId,
                    ProductId,
                    ProductPricing,
                    RiskLevel,
                    IsAvailable,
                    IsProductServiceable,
                    SurgeCharge,
                    Tax,
                    CreatedDate,
                    RowStamp
                )
                VALUES
                (
                    @VendorId,
                    @ProductId,
                    @ProductPricing,
                    @RiskLevel,
                    1,  -- Default IsAvailable = 1
                    1,  -- Default IsProductServiceable = 1
                    @SurgeCharge,
                    @Tax,
                    SYSDATETIME(),
                    SYSDATETIME()
                );
                
                SET @ResultMessage = 'Success: Vendor product created successfully.';
            END
        END
        
        ELSE
        BEGIN
            SET @ResultMessage = 'Error: Invalid action. Use UPSERT, DEACTIVATE, or UPDATE_AVAILABILITY.';
            ROLLBACK TRANSACTION;
            RETURN -4;
        END
        
        COMMIT TRANSACTION;
        RETURN 0;
        
    END TRY
    BEGIN CATCH
        IF @@TRANCOUNT > 0
            ROLLBACK TRANSACTION;
            
        SET @ResultMessage = 'Error: ' + ERROR_MESSAGE();
        RETURN -99;
    END CATCH
END
GO
/****** Object:  StoredProcedure [Vendor].[usp_UpdateVendorSubscriptions]    Script Date: 15-02-2026 20:06:59 ******/
SET ANSI_NULLS ON
GO
SET QUOTED_IDENTIFIER ON
GO



CREATE PROCEDURE [Vendor].[usp_UpdateVendorSubscriptions]
    -- Table-Valued Parameters
    @SubscriptionDetails dbo.SubscriptionDetailsType READONLY,
    @PaymentDetails dbo.PaymentDetailsType READONLY,
    @VendorId uniqueIdentifier,
    -- Output Parameters
    @OutVendorId UNIQUEIDENTIFIER OUTPUT,
    @OutSubscriptionId UNIQUEIDENTIFIER OUTPUT
AS
BEGIN
    SET NOCOUNT ON;
    SET XACT_ABORT ON;
    
    -- Declare IDs
  
    DECLARE @SubscriptionId UNIQUEIDENTIFIER = NEWID();
    DECLARE @PaymentId UNIQUEIDENTIFIER = NEWID();
    
    DECLARE @CurrentDateTime DATETIME2(7) = SYSDATETIME();
    DECLARE @SubscriptionStartDate DATE = CAST(GETDATE() AS DATE);
    DECLARE @SubscriptionEndDate DATE;
    
    -- Variables from table types
    DECLARE @PlanType NVARCHAR(20);
    DECLARE @PaymentAmount DECIMAL(10,2), @Currency NVARCHAR(10);
    DECLARE @Gateway NVARCHAR(50), @PaymentStatus NVARCHAR(20);
    
    
    
    -- Extract values from Subscription Details
    SELECT TOP 1 @PlanType = ISNULL(PlanType, 'FREE')
    FROM @SubscriptionDetails;
    IF @PlanType IS NULL SET @PlanType = 'FREE';
    
    -- Extract values from Payment Details
    SELECT TOP 1
        @PaymentAmount = Amount,
        @Currency = ISNULL(Currency, 'USD'),
        @Gateway = Gateway,
        @PaymentStatus = ISNULL(PaymentStatus, 'SUCCESS')
    FROM @PaymentDetails;
    
        
    -- Calculate subscription end date based on plan type
    SET @SubscriptionEndDate = CASE @PlanType
        WHEN 'FREE' THEN DATEADD(MONTH, 1, @SubscriptionStartDate)
        WHEN 'ANNUAL' THEN DATEADD(YEAR, 1, @SubscriptionStartDate)
        WHEN 'FIVE_YEAR' THEN DATEADD(YEAR, 5, @SubscriptionStartDate)
        ELSE DATEADD(MONTH, 1, @SubscriptionStartDate)
    END;
    
    BEGIN TRY
        BEGIN TRANSACTION;
        
        
        -- Step 5: Update into Audit.VendorSubscriptions

		UPDATE Audit.VendorSubscriptions
		SET 
			@SubscriptionId=VS.VendorSubscriptionId,
			PlanType=@PlanType, Status='ACTIVE',StartDate=@SubscriptionStartDate,EndDate=@SubscriptionEndDate
		,ModifiedDate=SYSDATETIME(),RowStamp=SYSDATETIME()
		FROM Audit.VendorSubscriptions VS
		WHERE VendorId=@VendorId 
        
        -- Step 6: Insert into Audit.VendorPayments (if payment amount provided)
        IF @PaymentAmount IS NOT NULL AND @PaymentAmount > 0
        BEGIN
            INSERT INTO [Audit].[VendorPayments] (
                VendorPaymentId, SubscriptionId, Amount, Currency,
                Gateway, PaymentStatus, CreatedDate, ModifiedDate, RowStamp
            )
            VALUES (
                @PaymentId, @SubscriptionId, @PaymentAmount, @Currency,
                @Gateway, @PaymentStatus, @CurrentDateTime, @CurrentDateTime, @CurrentDateTime
            );
        END
        
        
        COMMIT TRANSACTION;
        
        -- Set output parameters
        SET @OutVendorId = @VendorId;
        SET @OutSubscriptionId = @SubscriptionId;
        
        -- Return success
        SELECT 
            1 AS Success,
            'Vendor Subscription completed successfully' AS Message,
            @VendorId AS VendorId,
            @SubscriptionId AS SubscriptionId;
            
    END TRY
    BEGIN CATCH
        IF @@TRANCOUNT > 0
            ROLLBACK TRANSACTION;
            
        -- Set output parameters to NULL on error
        SET @OutVendorId = NULL;
        SET @OutSubscriptionId = NULL;
        
        -- Return error details
        SELECT 
            0 AS Success,
            ERROR_MESSAGE() AS Message,
            ERROR_NUMBER() AS ErrorNumber,
            ERROR_LINE() AS ErrorLine,
            ERROR_PROCEDURE() AS ErrorProcedure;
            
        THROW;
    END CATCH
END
GO
/****** Object:  StoredProcedure [Vendor].[usp_VendorOnboarding]    Script Date: 15-02-2026 20:06:59 ******/
SET ANSI_NULLS ON
GO
SET QUOTED_IDENTIFIER ON
GO

CREATE   PROCEDURE [Vendor].[usp_VendorOnboarding]
    -- Table-Valued Parameters
    @EntityDetails dbo.EntityDetailsType READONLY,
    @EntityVendorDetails dbo.EntityVendorDetailsType READONLY,
    @VendorDetails dbo.VendorDetailsType READONLY,
    @Products dbo.ProductDetailsType READONLY,
    @SubscriptionDetails dbo.SubscriptionDetailsType READONLY,
    @PaymentDetails dbo.PaymentDetailsType READONLY,
    @Documents dbo.ComplianceDocumentType READONLY,
    @ApprovalDetails dbo.ApprovalDetailsType READONLY,
    
    -- Output Parameters
    @OutEntityId UNIQUEIDENTIFIER OUTPUT,
    @OutVendorId UNIQUEIDENTIFIER OUTPUT,
    @OutSubscriptionId UNIQUEIDENTIFIER OUTPUT
AS
BEGIN
    SET NOCOUNT ON;
    SET XACT_ABORT ON;
    
    -- Declare IDs
    DECLARE @EntityId UNIQUEIDENTIFIER = NEWID();
    DECLARE @EntityVendorId UNIQUEIDENTIFIER = NEWID();
    DECLARE @VendorId UNIQUEIDENTIFIER = NEWID();
    DECLARE @SubscriptionId UNIQUEIDENTIFIER = NEWID();
    DECLARE @PaymentId UNIQUEIDENTIFIER = NEWID();
    DECLARE @DecisionId UNIQUEIDENTIFIER = NEWID();
    DECLARE @CurrentDateTime DATETIME2(7) = SYSDATETIME();
    DECLARE @SubscriptionStartDate DATE = CAST(GETDATE() AS DATE);
    DECLARE @SubscriptionEndDate DATE;
	DECLARE @OrderID nvarchar(200);
	DECLARE @Longitude decimal(15,12);
	DECLARE @Latitude decimal(15,12);
	DECLARE @CongnitoId varchar(100);
    
    -- Variables from table types
    DECLARE @EntityName NVARCHAR(150), @Country NVARCHAR(50), @State NVARCHAR(50);
    DECLARE @City NVARCHAR(50), @Address NVARCHAR(500), @RiskLevel NVARCHAR(20);
    DECLARE @TaxId NVARCHAR(150), @IdentifierId NVARCHAR(150), @IdentifierType NVARCHAR(150);
    DECLARE @PrimaryContactName NVARCHAR(100), @Phone NVARCHAR(20), @Email NVARCHAR(100);
    DECLARE @CategoryId UNIQUEIDENTIFIER, @SubCategoryId UNIQUEIDENTIFIER;
    DECLARE @WorkingDays VARCHAR(200), @WorkingHours VARCHAR(20);
    DECLARE @ServiceType NVARCHAR(1500), @ServiceStatusProvision NVARCHAR(800);
    DECLARE @PlanType NVARCHAR(20);
    DECLARE @PaymentAmount DECIMAL(10,2), @Currency NVARCHAR(10);
    DECLARE @Gateway NVARCHAR(200), @PaymentStatus NVARCHAR(20);
    DECLARE @ApprovalMode NVARCHAR(10), @EntityType NVARCHAR(10);
    
    -- Extract values from Entity Details
    SELECT TOP 1
        @EntityName = EntityName,
        @Country = Country,
        @State = State,
        @City = City,
        @Address = Address,
		@Longitude = [Latitude],
		@Latitude = [Latitude],
        @RiskLevel = ISNULL(RiskLevel, 'LOW')
    FROM @EntityDetails;
    
    -- Validate required entity name
    IF @EntityName IS NULL
    BEGIN
        RAISERROR('EntityName is required in @EntityDetails', 16, 1);
        RETURN;
    END
    
    -- Extract values from Entity Vendor Details
    SELECT TOP 1
        @TaxId = TaxId,
        @IdentifierId = IdentifierId,
        @IdentifierType = IdentifierType
    FROM @EntityVendorDetails;
    
    -- Extract values from Vendor Details
    SELECT TOP 1
        @PrimaryContactName = PrimaryContactName,
        @Phone = Phone,
        @Email = Email,
        @CategoryId = CategoryId,
        @SubCategoryId = ISNULL(SubCategoryId, '00000000-0000-0000-0000-000000000000'),
        @WorkingDays = WorkingDays,
        @WorkingHours = WorkingHours,
        @ServiceType = ISNULL(ServiceType, 'Scheduled'),
        @ServiceStatusProvision = ServiceStatusProvision,
		@CongnitoId= [CongnitoId]
    FROM @VendorDetails;
    
    -- Extract values from Subscription Details
    SELECT TOP 1 @PlanType = ISNULL(PlanType, 'FREE'), @OrderID=[OrderId]
    FROM @SubscriptionDetails;
    IF @PlanType IS NULL SET @PlanType = 'FREE';
    
    -- Extract values from Payment Details
    SELECT TOP 1
        @PaymentAmount = Amount,
        @Currency = ISNULL(Currency, 'USD'),
        @Gateway = Gateway,
        @PaymentStatus = ISNULL(PaymentStatus, 'SUCCESS')
    FROM @PaymentDetails;
    
    -- Extract values from Approval Details
    SELECT TOP 1
        @ApprovalMode = ISNULL(ApprovalMode, 'MANUAL'),
        @EntityType = ISNULL(EntityType, 'VENDOR')
    FROM @ApprovalDetails;
    IF @ApprovalMode IS NULL SET @ApprovalMode = 'MANUAL';
    IF @EntityType IS NULL SET @EntityType = 'VENDOR';
    
    -- Calculate subscription end date based on plan type
    SET @SubscriptionEndDate = CASE @PlanType
        WHEN 'FREE' THEN DATEADD(MONTH, 1, @SubscriptionStartDate)
        WHEN 'ANNUAL' THEN DATEADD(YEAR, 1, @SubscriptionStartDate)
        WHEN 'FIVE_YEAR' THEN DATEADD(YEAR, 5, @SubscriptionStartDate)
        ELSE DATEADD(MONTH, 1, @SubscriptionStartDate)
    END;
    
    BEGIN TRY
        BEGIN TRANSACTION;
        
        -- Step 1: Insert into Vendor.Entity
        INSERT INTO [Vendor].[Entity] (
            EntityId, EntityName, Country, State, City, Address,[Latitude],[Longitude],Location,
            RiskLevel, IsBlacklisted, CreatedDate, ModifiedDate, RowStamp
        )
        VALUES (
            @EntityId, @EntityName, @Country, @State, @City, @Address,@Latitude,@Longitude,
			CASE 
			WHEN @Longitude IS NOT NULL AND @Latitude IS NOT NULL 
			THEN geography::Point(@Latitude, @Longitude, 4326)
			ELSE NULL END, 
            @RiskLevel, 0, @CurrentDateTime, @CurrentDateTime, @CurrentDateTime
        );
        
        -- Step 2: Insert into Vendor.EntityVendorDetails with IsKycVerified = 0
        INSERT INTO [Vendor].[EntityVendorDetails] (
            EntityVendorId, EntityId, TaxId, IdentifierId, IdentifierType,
            IsKycVerified, CreatedDate, ModifiedDate, RowStamp
        )
        VALUES (
            @EntityVendorId, @EntityId, @TaxId, @IdentifierId, @IdentifierType,
            0, @CurrentDateTime, @CurrentDateTime, @CurrentDateTime
        );
        
        -- Step 3: Insert into Vendor.Vendors with OnboardingStatus = 'DRAFT'
        INSERT INTO [Vendor].[Vendors] (
            VendorId, EntityId, PrimaryContactName, Phone, Email,
            CategoryId, SubCategoryId, OnboardingStatus, CreatedDate,
            ModifiedDate, RowStamp, WorkingDays, WorkingHours,
            ServiceType, ServiceStatusProvision, IsAvailable, CongnitoId
        )
        VALUES (
            @VendorId, @EntityId, @PrimaryContactName, @Phone, @Email,
            @CategoryId, @SubCategoryId, 'SUBMITTED', @CurrentDateTime,
            @CurrentDateTime, @CurrentDateTime, @WorkingDays, @WorkingHours,
            @ServiceType, @ServiceStatusProvision, 1,@CongnitoId
        );
        
        -- Step 4: Insert Products if available
        IF EXISTS (SELECT 1 FROM @Products)
        BEGIN
            INSERT INTO [Vendor].[VendorProduct] (
                VendorProductId, VendorId, ProductId, ProductPricing,
                RiskLevel, IsAvailable, IsProductServiceable,
                CreatedDate, ModifiedDate, RowStamp, SurgeCharge, Tax
            )
            SELECT 
                NEWID(), @VendorId, ProductId, ProductPricing,
                ISNULL(RiskLevel, 'LOW'), ISNULL(IsAvailable, 0),
                ISNULL(IsProductServiceable, 0), @CurrentDateTime,
                @CurrentDateTime, @CurrentDateTime, SurgeCharge, Tax
            FROM @Products;
        END
        
        -- Step 5: Insert into Audit.VendorSubscriptions
        INSERT INTO [Audit].[VendorSubscriptions] (
            VendorSubscriptionId, VendorId,OrderId, PlanType, Status,
            StartDate, EndDate, CreatedDate, ModifiedDate, RowStamp
        )
        VALUES (
            @SubscriptionId, @VendorId,@OrderID, @PlanType, 'ACTIVE',
            @SubscriptionStartDate, @SubscriptionEndDate,
            @CurrentDateTime, @CurrentDateTime, @CurrentDateTime
        );
        
        -- Step 6: Insert into Audit.VendorPayments (if payment amount provided)
        IF @PaymentAmount IS NOT NULL AND @PaymentAmount > 0
        BEGIN
            INSERT INTO [Audit].[VendorPayments] (
                VendorPaymentId, SubscriptionId, Amount, Currency,
                Gateway, PaymentStatus, CreatedDate, ModifiedDate, RowStamp
            )
            VALUES (
                @PaymentId, @SubscriptionId, @PaymentAmount, @Currency,
                @Gateway, @PaymentStatus, @CurrentDateTime, @CurrentDateTime, @CurrentDateTime
            );
        END
        
        -- Step 7: Insert Compliance Documents
        IF EXISTS (SELECT 1 FROM @Documents)
        BEGIN
            INSERT INTO [Audit].[VendorComplianceDocuments] (
                DocumentId, EntityId, DocumentType, DocumnetContent,
                Status, VerifiedBy, CreatedDate, ModifiedDate, RowStamp
            )
            SELECT 
                NEWID(), @EntityId, DocumentType, DocumentContent,
                ISNULL(Status, 'MISSING'), NULL,
                @CurrentDateTime, @CurrentDateTime, @CurrentDateTime
            FROM @Documents;
        END
        
        -- Step 8: Insert into Audit.VendorApprovalDecisions
        INSERT INTO [Audit].[VendorApprovalDecisions] (
            DecisionId, VendorId, CategoryId, SubCategoryId,
            Decision, ReasonCodes, CreatedDate, ModifiedDate,
            RowStamp, ApprovalMode, EntityType
        )
        VALUES (
            @DecisionId, @VendorId, 
            ISNULL(@CategoryId, '00000000-0000-0000-0000-000000000000'),
            ISNULL(@SubCategoryId, '00000000-0000-0000-0000-000000000000'),
            'PENDING', 
            NULL, @CurrentDateTime, @CurrentDateTime,
            @CurrentDateTime, @ApprovalMode, @EntityType
        );
        
        -- Update vendor status to SUBMITTED
        UPDATE [Vendor].[Vendors]
        SET OnboardingStatus = 'SUBMITTED',
            ModifiedDate = @CurrentDateTime,
            RowStamp = @CurrentDateTime
        WHERE VendorId = @VendorId;
        
        COMMIT TRANSACTION;
        
        -- Set output parameters
        SET @OutEntityId = @EntityId;
        SET @OutVendorId = @VendorId;
        SET @OutSubscriptionId = @SubscriptionId;
        
        -- Return success
        SELECT 
            1 AS Success,
            'Vendor onboarding completed successfully' AS Message,
            @EntityId AS EntityId,
            @VendorId AS VendorId,
            @SubscriptionId AS SubscriptionId;
            
    END TRY
    BEGIN CATCH
        IF @@TRANCOUNT > 0
            ROLLBACK TRANSACTION;
            
        -- Set output parameters to NULL on error
        SET @OutEntityId = NULL;
        SET @OutVendorId = NULL;
        SET @OutSubscriptionId = NULL;
        
        -- Return error details
        SELECT 
            0 AS Success,
            ERROR_MESSAGE() AS Message,
            ERROR_NUMBER() AS ErrorNumber,
            ERROR_LINE() AS ErrorLine,
            ERROR_PROCEDURE() AS ErrorProcedure;
            
        THROW;
    END CATCH
END
GO
USE [master]
GO
ALTER DATABASE [HeiBuddyServices] SET  READ_WRITE 
GO
