> ![](./image1.png){width="2.506666666666667in"
> height="2.506666666666667in"}
>
> Assignment#2
>
> Housing Society ERP (HS-ERP)
>
> **SE-322 Software Design and Architecture**
>
> Instructor: Engr Said Nabi
>
> **Submitted By:**

  -----------------------------------------------------------------------
  Abdul Hakeem Lashari                                    2023007
  ------------------------------------------------------- ---------------
  Muhammad Sawaiz Aslam                                   2023505

  -----------------------------------------------------------------------

> *Faculty of Computer Science and Engineering GIK Institute of
> Engineering Sciences and Technology*

# 

# Contents {#contents .TOC-Heading}

[Task 1: Class Identification
[3](#task-1-class-identification)](#task-1-class-identification)

[1.1 Presentation Layer (UI Layer)
[3](#presentation-layer-ui-layer)](#presentation-layer-ui-layer)

[LoginView [3](#loginview)](#loginview)

[AdminDashboard [3](#admindashboard)](#admindashboard)

[ResidentDashboard [4](#residentdashboard)](#residentdashboard)

[AccountantDashboard [4](#accountantdashboard)](#accountantdashboard)

[1.2 Domain Layer (Business Logic)
[5](#domain-layer-business-logic)](#domain-layer-business-logic)

[User (Abstract Class) [5](#user-abstract-class)](#user-abstract-class)

[Admin [5](#admin)](#admin)

[Resident [6](#resident)](#resident)

[Accountant [7](#accountant)](#accountant)

[Unit [7](#unit)](#unit)

[Invoice [8](#invoice)](#invoice)

[Payment [8](#payment)](#payment)

[MaintenanceRequest [9](#maintenancerequest)](#maintenancerequest)

[ResidentManager [10](#residentmanager)](#residentmanager)

[BillingManager [10](#billingmanager)](#billingmanager)

[MaintenanceManager [11](#maintenancemanager)](#maintenancemanager)

[ReportGenerator (Abstract Class)
[11](#reportgenerator-abstract-class)](#reportgenerator-abstract-class)

[PaymentReport [12](#paymentreport)](#paymentreport)

[MaintenanceReport [12](#maintenancereport)](#maintenancereport)

[AuthenticationService
[13](#authenticationservice)](#authenticationservice)

[NotificationService (Optional for MVP)
[13](#notificationservice-optional-for-mvp)](#notificationservice-optional-for-mvp)

[1.3 Data Layer (Persistence)
[14](#data-layer-persistence)](#data-layer-persistence)

[Repository (Interface)
[14](#repository-interface)](#repository-interface)

[ResidentRepository [14](#residentrepository)](#residentrepository)

[InvoiceRepository [15](#invoicerepository)](#invoicerepository)

[PaymentRepository [15](#paymentrepository)](#paymentrepository)

[MaintenanceRepository
[16](#maintenancerepository)](#maintenancerepository)

[UserRepository [16](#userrepository)](#userrepository)

[DatabaseConnection [17](#databaseconnection)](#databaseconnection)

[Task 2: CRC Cards (Conceptual Design)
[18](#task-2-crc-cards-conceptual-design)](#task-2-crc-cards-conceptual-design)

[Task 3: UML Class Diagram
[18](#task-3-uml-class-diagram)](#task-3-uml-class-diagram)

[Task 4: Design Patterns Planning
[18](#task-4-design-patterns-planning)](#task-4-design-patterns-planning)

[Task 5: Design Principles and SOLID Compliance
[19](#task-5-design-principles-and-solid-compliance)](#task-5-design-principles-and-solid-compliance)

[5.1 OOAD Design Principles
[19](#ooad-design-principles)](#ooad-design-principles)

[Abstraction [19](#abstraction)](#abstraction)

[Encapsulation [19](#encapsulation)](#encapsulation)

[Inheritance [19](#inheritance)](#inheritance)

[Polymorphism [20](#polymorphism)](#polymorphism)

[Cohesion & Coupling [20](#cohesion-coupling)](#cohesion-coupling)

[5.2 SOLID Principles [20](#section-19)](#section-19)

# Task 1: Class Identification

## 1.1 Presentation Layer (UI Layer)

These classes represent the user interfaces for different user roles and
the secure entry point to the system.

### LoginView

**Purpose:** Handles user authentication and login interface.

**Responsibilities:** Display login form, validate user credentials,
route to appropriate dashboard based on user role.

**Key Attributes:**

-   currentUser: User
-   loginStatus: Boolean
-   errorMessage: String

**Key Methods:**

-   displayLoginForm(): void
-   validateCredentials(): Boolean
-   redirectToDashboard(userRole: String): void

**Relationships:** Associates with AuthenticationService, User

### AdminDashboard

**Purpose:** Main interface for administrative operations and system
overview.

**Responsibilities:** Display admin menu, navigate to modules, show
system overview.

**Key Attributes:**

-   adminUser: Admin
-   menuOptions: List
-   systemMetrics: Dashboard

**Key Methods:**

-   displayMenu(): void
-   navigateToModule(moduleName: String): void
-   refreshSystemStatus(): void

**Relationships:** Associates with Admin, ResidentManager,
BillingManager, MaintenanceManager

### ResidentDashboard

**Purpose:** Main interface for resident operations and account
management.

**Responsibilities:** Display resident profile, show pending invoices,
display maintenance requests.

**Key Attributes:**

-   residentUser: Resident
-   invoiceList: List
-   requestList: List

**Key Methods:**

-   displayDashboard(): void
-   viewInvoices(): List
-   viewMaintenanceRequests(): List
-   submitMaintenanceRequest(description: String): MaintenanceRequest

**Relationships:** Associates with Resident, Invoice,
MaintenanceRequest, Payment

### AccountantDashboard

**Purpose:** Interface for accounting and billing operations.

**Responsibilities:** Access billing functions, generate invoices, view
payment records.

**Key Attributes:**

-   accountantUser: Accountant
-   billingOptions: List

**Key Methods:**

-   displayBillingModule(): void
-   generateInvoice(): Invoice
-   viewPayments(): List
-   generateFinancialReport(): Report

**Relationships:** Associates with Accountant, BillingManager, Invoice,
Payment

## 1.2 Domain Layer (Business Logic)

These classes represent the core entities and business logic required
for the proposed functionalities.

### User (Abstract Class)

**Purpose:** Base class for all system users, representing common user
properties.

**Responsibilities:** Store common user attributes, handle basic
authentication, manage user profile.

**Key Attributes:**

-   userId: String (Primary Key)
-   username: String
-   password: String
-   email: String
-   fullName: String
-   role: Enum (Admin, Resident, Accountant)
-   createdDate: DateTime

**Key Methods:**

-   login(): Boolean
-   logout(): void
-   updateProfile(profileData: Map): void
-   changePassword(oldPassword: String, newPassword: String): Boolean

**Relationships:** Inherited by Admin, Resident, Accountant; Associates
with UserRepository

### Admin

**Purpose:** Represents administrative users with system-wide access and
control.

**Responsibilities:** Manage residents, manage units, assign maintenance
tasks, access all modules.

**Key Attributes:**

-   adminId: String (Primary Key)
-   adminLevel: Integer
-   permissions: Set
-   department: String

**Key Methods:**

-   manageResidents(operation: String, residentData: Map): void
-   manageUnits(operation: String, unitData: Map): void
-   assignMaintenanceTask(taskId: String, assignee: String): void
-   approvePayment(paymentId: String): void

**Relationships:** Inherits from User; Associates with ResidentManager,
MaintenanceManager

### Resident

**Purpose:** Represents housing society residents and their interactions
with the system.

**Responsibilities:** View personal invoices and payments, make bill
payments, submit maintenance requests.

**Key Attributes:**

-   residentId: String (Primary Key)
-   unitNumber: String
-   contactInfo: String
-   joinDate: DateTime
-   status: Enum (Active, Inactive, Suspended)

**Key Methods:**

-   viewInvoices(): List
-   makePayment(invoiceId: String, amount: Double): Payment
-   raiseMaintenanceRequest(description: String, priority: String):
    MaintenanceRequest
-   getPaymentHistory(): List

**Relationships:** Inherits from User; Associates with Unit, Invoice,
Payment, MaintenanceRequest

### 

### Accountant

**Purpose:** Represents accounting staff members handling financial
operations.

**Responsibilities:** Generate invoices, record payments, maintain
billing records, generate financial reports.

**Key Attributes:**

-   accountantId: String (Primary Key)
-   department: String
-   qualifications: String
-   employeeId: String

**Key Methods:**

-   generateInvoice(residentId: String, amount: Double, dueDate:
    DateTime): Invoice
-   recordPayment(invoiceId: String, amount: Double, method: String):
    Payment
-   updateBillingRecords(): void
-   generateFinancialReport(dateRange: DateRange): Report
-   calculateDueAmounts(): Map\<String, Double\>

**Relationships:** Inherits from User; Associates with BillingManager,
Invoice, Payment

### Unit

**Purpose:** Represents individual residential units in the housing
society.

**Responsibilities:** Store unit information, track unit occupancy,
maintain unit status.

**Key Attributes:**

-   unitId: String (Primary Key)
-   unitNumber: String
-   floor: Integer
-   size: Double
-   type: String
-   status: Enum (Occupied, Vacant, Under-Maintenance)
-   occupancyDate: DateTime

**Key Methods:**

-   assignResident(residentId: String): void
-   updateStatus(newStatus: String): void
-   getUnitDetails(): Map\<String, Object\>
-   getOccupant(): Resident

**Relationships:** Associates with Resident, MaintenanceRequest

### Invoice

**Purpose:** Represents monthly or periodic billing invoices for
residents.

**Responsibilities:** Store invoice details, calculate totals, track
payment status.

**Key Attributes:**

-   invoiceId: String (Primary Key)
-   residentId: String (Foreign Key)
-   amount: Double
-   dueDate: DateTime
-   issueDate: DateTime
-   status: Enum (Pending, Paid, Overdue, Cancelled)
-   description: String

**Key Methods:**

-   calculateTotal(): Double
-   updateStatus(newStatus: String): void
-   sendReminder(): void
-   markAsPaid(): void

**Relationships:** Associates with Resident, Payment; Uses
InvoiceRepository

### 

### Payment

**Purpose:** Represents payment transactions from residents.

**Responsibilities:** Record payment information, process transactions,
generate receipts.

**Key Attributes:**

-   paymentId: String (Primary Key)
-   invoiceId: String (Foreign Key)
-   residentId: String (Foreign Key)
-   amount: Double
-   paymentDate: DateTime
-   paymentMethod: Enum (Cash, Check, Bank Transfer, Credit Card)
-   transactionRef: String
-   status: Enum (Processed, Failed, Pending)

**Key Methods:**

-   processPayment(): Boolean
-   generateReceipt(): Receipt
-   validatePayment(): Boolean
-   recordTransaction(): void

**Relationships:** Associates with Invoice, Resident; Uses
PaymentRepository

### 

### MaintenanceRequest

**Purpose:** Represents maintenance service requests from residents.

**Responsibilities:** Track maintenance issues, store issue description,
maintain request status.

**Key Attributes:**

-   requestId: String (Primary Key)
-   residentId: String (Foreign Key)
-   unitId: String (Foreign Key)
-   description: String
-   priority: Enum (Low, Medium, High, Urgent)
-   status: Enum (Open, Assigned, In-Progress, Completed, Closed)
-   createdDate: DateTime
-   closedDate: DateTime

**Key Methods:**

-   updateStatus(newStatus: String): void
-   close(): void
-   escalate(): void
-   trackProgress(): String

**Relationships:** Associates with Resident, Unit; Uses
MaintenanceRepository

### 

### ResidentManager

**Purpose:** Manages all resident-related business operations.

**Responsibilities:** CRUD operations for residents, resident search and
filtering, unit assignment.

**Key Attributes:**

-   residentList: List
-   unitList: List
-   searchFilters: Map\<String, Object\>

**Key Methods:**

-   addResident(residentData: Map): Resident
-   updateResident(residentId: String, updatedData: Map): Resident
-   deleteResident(residentId: String): Boolean
-   getResident(residentId: String): Resident
-   searchResidents(filterCriteria: Map): List
-   assignUnit(residentId: String, unitId: String): void

**Relationships:** Associates with Resident, Unit, ResidentRepository

### 

### BillingManager

**Purpose:** Manages all billing and payment operations.

**Responsibilities:** Create invoices, process payments, track billing
status, generate billing reports.

**Key Attributes:**

-   invoiceList: List
-   paymentList: List
-   billingCycle: String

**Key Methods:**

-   createInvoice(residentId: String, amount: Double, dueDate:
    DateTime): Invoice
-   processPayment(paymentData: Map): Payment
-   trackPayment(paymentId: String): Payment
-   generateBillingReport(dateRange: DateRange): Report
-   calculateDueAmounts(): Map\<String, Double\>

**Relationships:** Associates with Invoice, Payment, InvoiceRepository,
PaymentRepository

### 

### MaintenanceManager

**Purpose:** Manages maintenance request workflow and task assignment.

**Responsibilities:** Receive maintenance requests, assign tasks, track
progress, close requests.

**Key Attributes:**

-   requestList: List
-   assignmentRules: Map\<String, Object\>

**Key Methods:**

-   receiveRequest(requestData: Map): MaintenanceRequest
-   assignTask(requestId: String, assignee: String): void
-   trackProgress(requestId: String): String
-   closeRequest(requestId: String): void
-   escalateRequest(requestId: String): void

**Relationships:** Associates with MaintenanceRequest,
MaintenanceRepository

### 

### ReportGenerator (Abstract Class)

**Purpose:** Base class for generating system reports.

**Responsibilities:** Define report structure and interface, handle
report formatting and export.

**Key Attributes:**

-   reportType: String
-   dateRange: DateRange
-   reportData: Map\<String, Object\>
-   format: Enum (PDF, Excel, CSV)

**Key Methods:**

-   generateReport(): Report
-   exportReport(format: String): File
-   formatData(): void
-   validateData(): Boolean

**Relationships:** Inherited by PaymentReport, MaintenanceReport

### 

### PaymentReport

**Purpose:** Generates payment and financial reports.

**Responsibilities:** Calculate payment summaries, create financial
reports, analyze payment trends.

**Key Attributes:**

-   paymentData: List
-   summary: Map\<String, Double\>
-   totals: Totals

**Key Methods:**

-   generateReport(): Report
-   calculateTotals(): Double
-   analyzeTrends(): Map\<String, Object\>

**Relationships:** Inherits from ReportGenerator; Uses
PaymentRepository, Payment

### 

### MaintenanceReport

**Purpose:** Generates maintenance activity reports.

**Responsibilities:** Summarize maintenance activities, track completion
rates, analyze trends.

**Key Attributes:**

-   maintenanceData: List
-   summary: Map\<String, Object\>
-   statistics: Statistics

**Key Methods:**

-   generateReport(): Report
-   summarizeActivities(): Map\<String, Object\>
-   calculateMetrics(): Map\<String, Double\>

**Relationships:** Inherits from ReportGenerator; Uses
MaintenanceRepository, MaintenanceRequest

### 

### AuthenticationService

**Purpose:** Handles user authentication and session management.

**Responsibilities:** Validate credentials, manage user sessions, handle
logout and token management.

**Key Attributes:**

-   sessionManager: SessionManager
-   activeUsers: Map\<String, Session\>
-   tokenList: List

**Key Methods:**

-   authenticate(username: String, password: String): Boolean
-   validateCredentials(user: User, password: String): Boolean
-   createSession(userId: String): Session
-   validateToken(token: String): Boolean
-   logout(userId: String): void

**Relationships:** Associates with User, UserRepository; Uses Singleton
Pattern

### 

### NotificationService (Optional for MVP)

**Purpose:** Handles system-wide notifications for residents and admins.

**Responsibilities:** Send notifications via different channels, queue
messages, manage delivery status.

**Key Attributes:**

-   notificationQueue: Queue
-   channels: List
-   templates: Map\<String, Template\>

**Key Methods:**

-   sendNotification(recipient: String, message: String): void
-   queueNotification(notification: Notification): void
-   selectChannel(channelType: String): Channel
-   trackDelivery(notificationId: String): DeliveryStatus

**Relationships:** Uses NotificationStrategy; Associates with Resident,
Admin

## 

## 1.3 Data Layer (Persistence)

These classes are responsible for data storage and retrieval, essential
for all functional requirements.

### Repository (Interface)

**Purpose:** Define standard data access interface for all repositories.

**Responsibilities:** Establish CRUD operation contract for all
repositories, define data persistence interface.

**Key Methods:**

-   save(entity: T): T
-   findById(id: String): T
-   findAll(): List
-   update(entity: T): T
-   delete(id: String): Boolean

**Relationships:** Implemented by ResidentRepository, InvoiceRepository,
PaymentRepository, MaintenanceRepository, UserRepository

### 

### ResidentRepository

**Purpose:** Data access layer for resident entities.

**Responsibilities:** Persist and retrieve resident data, query
residents by various criteria.

**Key Attributes:**

-   database: DatabaseConnection

**Key Methods:**

-   save(resident: Resident): Resident
-   findById(residentId: String): Resident
-   findAll(): List
-   update(resident: Resident): Resident
-   delete(residentId: String): Boolean
-   findByUnit(unitId: String): Resident
-   searchByName(name: String): List

**Relationships:** Implements Repository; Associates with Resident,
DatabaseConnection

### 

### InvoiceRepository

**Purpose:** Data access layer for invoice entities.

**Responsibilities:** Persist and retrieve invoice data, query invoices
by status and resident.

**Key Attributes:**

-   database: DatabaseConnection

**Key Methods:**

-   save(invoice: Invoice): Invoice
-   findById(invoiceId: String): Invoice
-   findByResident(residentId: String): List
-   findByStatus(status: String): List
-   update(invoice: Invoice): Invoice
-   delete(invoiceId: String): Boolean

**Relationships:** Implements Repository; Associates with Invoice,
DatabaseConnection

### 

### PaymentRepository

**Purpose:** Data access layer for payment entities.

**Responsibilities:** Persist and retrieve payment data, query payment
history.

**Key Attributes:**

-   database: DatabaseConnection

**Key Methods:**

-   save(payment: Payment): Payment
-   findById(paymentId: String): Payment
-   findByInvoice(invoiceId: String): List
-   findByResident(residentId: String): List
-   update(payment: Payment): Payment
-   delete(paymentId: String): Boolean

**Relationships:** Implements Repository; Associates with Payment,
DatabaseConnection

### 

### MaintenanceRepository

**Purpose:** Data access layer for maintenance request entities.

**Responsibilities:** Persist and retrieve maintenance data, query by
status and date ranges.

**Key Attributes:**

-   database: DatabaseConnection

**Key Methods:**

-   save(request: MaintenanceRequest): MaintenanceRequest
-   findById(requestId: String): MaintenanceRequest
-   findByStatus(status: String): List
-   findByUnit(unitId: String): List
-   update(request: MaintenanceRequest): MaintenanceRequest
-   delete(requestId: String): Boolean

**Relationships:** Implements Repository; Associates with
MaintenanceRequest, DatabaseConnection

### 

### UserRepository

**Purpose:** Data access layer for user entities.

**Responsibilities:** Persist and retrieve user data, authenticate
users, query users by criteria.

**Key Attributes:**

-   database: DatabaseConnection

**Key Methods:**

-   save(user: User): User
-   findById(userId: String): User
-   findByUsername(username: String): User
-   update(user: User): User
-   delete(userId: String): Boolean
-   authenticate(username: String, passwordHash: String): User

**Relationships:** Implements Repository; Associates with User,
DatabaseConnection

### 

### DatabaseConnection

**Purpose:** Manages database connectivity and query execution.

**Responsibilities:** Establish and maintain database connections,
execute queries, handle transactions.

**Key Attributes:**

-   connectionString: String
-   connection: Connection
-   connectionPool: ConnectionPool

**Key Methods:**

-   connect(): void
-   disconnect(): void
-   executeQuery(query: String): ResultSet
-   executeTransaction(queries: List): void
-   getConnection(): Connection

**Relationships:** Used by all repository classes; Uses Singleton
Pattern

# Task 2: CRC Cards (Conceptual Design)

# PRESENTATION LAYER (UI Layer)

  ------------------------------------------------------------------------
  Class Name              Responsibilities        Collaborators
  ----------------------- ----------------------- ------------------------
  LoginView               Display login form,     AuthenticationService,
                          validate credentials,   User
                          redirect user           

  ------------------------------------------------------------------------

  -----------------------------------------------------------------------
  Class Name              Responsibilities        Collaborators
  ----------------------- ----------------------- -----------------------
  AdminDashboard          Show admin menu,        Admin, ResidentManager,
                          navigate modules,       BillingManager,
                          display system overview MaintenanceManager

  -----------------------------------------------------------------------

  -----------------------------------------------------------------------
  Class Name              Responsibilities        Collaborators
  ----------------------- ----------------------- -----------------------
  ResidentDashboard       Show resident profile,  Resident, Invoice,
                          invoices, maintenance   MaintenanceRequest,
                          requests                Payment

  -----------------------------------------------------------------------

  -----------------------------------------------------------------------
  Class Name              Responsibilities        Collaborators
  ----------------------- ----------------------- -----------------------
  AccountantDashboard     Access billing,         Accountant,
                          generate invoices, view BillingManager,
                          payments                Invoice, Payment

  -----------------------------------------------------------------------

# DOMAIN LAYER (Business Logic)

  -----------------------------------------------------------------------
  Class Name              Responsibilities        Collaborators
  ----------------------- ----------------------- -----------------------
  User (Abstract)         Store user data,        UserRepository,
                          authentication, profile AuthenticationService
                          management              

  -----------------------------------------------------------------------

  -----------------------------------------------------------------------
  Class Name              Responsibilities        Collaborators
  ----------------------- ----------------------- -----------------------
  Admin                   Manage residents/units, ResidentManager,
                          assign maintenance,     MaintenanceManager,
                          approve payments        BillingManager

  -----------------------------------------------------------------------

  -----------------------------------------------------------------------
  Class Name              Responsibilities        Collaborators
  ----------------------- ----------------------- -----------------------
  Resident                View invoices, make     Unit, Invoice, Payment,
                          payments, submit        MaintenanceRequest
                          maintenance requests    

  -----------------------------------------------------------------------

  -----------------------------------------------------------------------
  Class Name              Responsibilities        Collaborators
  ----------------------- ----------------------- -----------------------
  Accountant              Generate invoices,      BillingManager,
                          record payments,        Invoice, Payment
                          billing reports         

  -----------------------------------------------------------------------

  -----------------------------------------------------------------------
  Class Name              Responsibilities        Collaborators
  ----------------------- ----------------------- -----------------------
  Unit                    Track unit details,     Resident,
                          occupancy, status       MaintenanceRequest

  -----------------------------------------------------------------------

  -----------------------------------------------------------------------
  Class Name              Responsibilities        Collaborators
  ----------------------- ----------------------- -----------------------
  Invoice                 Store invoice info,     Resident, Payment,
                          calculate total, update InvoiceRepository
                          status                  

  -----------------------------------------------------------------------

  -----------------------------------------------------------------------
  Class Name              Responsibilities        Collaborators
  ----------------------- ----------------------- -----------------------
  Payment                 Process payment,        Invoice, Resident,
                          validate, generate      PaymentRepository
                          receipt                 

  -----------------------------------------------------------------------

  -----------------------------------------------------------------------
  Class Name             Responsibilities        Collaborators
  ---------------------- ----------------------- ------------------------
  MaintenanceRequest     Track maintenance       Resident, Unit,
                         issue,                  MaintenanceRepository
                         update/escalate/close   
                         request                 

  -----------------------------------------------------------------------

  -----------------------------------------------------------------------
  Class Name              Responsibilities        Collaborators
  ----------------------- ----------------------- -----------------------
  ResidentManager         CRUD residents,         Resident, Unit,
                          search/filter, assign   ResidentRepository
                          units                   

  -----------------------------------------------------------------------

  -----------------------------------------------------------------------
  Class Name              Responsibilities        Collaborators
  ----------------------- ----------------------- -----------------------
  BillingManager          Create invoices,        Invoice, Payment,
                          process payments,       InvoiceRepository,
                          billing reports         PaymentRepository

  -----------------------------------------------------------------------

  ---------------------------------------------------------------------------
  Class Name             Responsibilities             Collaborators
  ---------------------- ---------------------------- -----------------------
  MaintenanceManager     Receive/assign/track/close   MaintenanceRequest,
                         maintenance requests         MaintenanceRepository

  ---------------------------------------------------------------------------

  -----------------------------------------------------------------------
  Class Name              Responsibilities        Collaborators
  ----------------------- ----------------------- -----------------------
  ReportGenerator         Define report           PaymentReport,
  (Abstract)              structure, formatting,  MaintenanceReport
                          export                  

  -----------------------------------------------------------------------

  -----------------------------------------------------------------------
  Class Name              Responsibilities        Collaborators
  ----------------------- ----------------------- -----------------------
  PaymentReport           Generate payment        PaymentRepository,
                          summary and financial   Payment
                          reports                 

  -----------------------------------------------------------------------

  ------------------------------------------------------------------------
  Class Name              Responsibilities        Collaborators
  ----------------------- ----------------------- ------------------------
  MaintenanceReport       Summarize maintenance   MaintenanceRepository,
                          activities and metrics  MaintenanceRequest

  ------------------------------------------------------------------------

  -----------------------------------------------------------------------
  Class Name              Responsibilities        Collaborators
  ----------------------- ----------------------- -----------------------
  AuthenticationService   Validate credentials,   UserRepository,
                          manage sessions/tokens  SessionManager,
                                                  LoginView

  -----------------------------------------------------------------------

  -----------------------------------------------------------------------
  Class Name              Responsibilities        Collaborators
  ----------------------- ----------------------- -----------------------
  NotificationService     Send notifications,     Resident, Admin,
                          queue messages, track   NotificationStrategy
                          delivery                

  -----------------------------------------------------------------------

# DATA LAYER (Persistence Layer)

  -----------------------------------------------------------------------
  Class Name              Responsibilities        Collaborators
  ----------------------- ----------------------- -----------------------
  Repository (Interface)  CRUD operations         All repository classes
                          contract for data       
                          access                  

  -----------------------------------------------------------------------

  -----------------------------------------------------------------------
  Class Name             Responsibilities          Collaborators
  ---------------------- ------------------------- ----------------------
  ResidentRepository     Save/update/find/delete   Resident,
                         residents                 DatabaseConnection

  -----------------------------------------------------------------------

  -----------------------------------------------------------------------
  Class Name              Responsibilities        Collaborators
  ----------------------- ----------------------- -----------------------
  InvoiceRepository       Save/update/find        Invoice,
                          invoices                DatabaseConnection

  -----------------------------------------------------------------------

  -----------------------------------------------------------------------
  Class Name              Responsibilities        Collaborators
  ----------------------- ----------------------- -----------------------
  PaymentRepository       Save/update/find        Payment,
                          payments                DatabaseConnection

  -----------------------------------------------------------------------

  ------------------------------------------------------------------------
  Class Name               Responsibilities        Collaborators
  ------------------------ ----------------------- -----------------------
  MaintenanceRepository    Save/update/find        MaintenanceRequest,
                           maintenance requests    DatabaseConnection

  ------------------------------------------------------------------------

  --------------------------------------------------------------------------
  Class Name         Responsibilities                Collaborators
  ------------------ ------------------------------- -----------------------
  UserRepository     Save/update/find/authenticate   User,
                     users                           DatabaseConnection,
                                                     AuthenticationService

  --------------------------------------------------------------------------

  -----------------------------------------------------------------------
  Class Name              Responsibilities        Collaborators
  ----------------------- ----------------------- -----------------------
  DatabaseConnection      Manage DB connections & All repositories
                          transactions            

  -----------------------------------------------------------------------

# Task 3: UML Class Diagram

![](./image2.png){width="6.5in" height="2.9375in"}

# Task 4: Design Patterns Planning

  ---------------------------------------------------------------------------------------
  **Pattern Name** **Pattern    **Applied To / Module**  **Problem      **Why This
                   Type**                                Solved**       Pattern?**
  ---------------- ------------ ------------------------ -------------- -----------------
  **Factory        Creational   ReportGenerator,         Flexible       Enables adding
  Method**                      PaymentReport,           report         new report types
                                MaintenanceReport        creation       without modifying
                                                         without tight  existing code
                                                         coupling       

  **Singleton**    Creational   DatabaseConnection       Ensure single  Prevents resource
                                                         database       exhaustion,
                                                         connection     provides global
                                                         instance       access point

  **Repository**   Structural   ResidentRepository,      Decouple       Loose coupling,
                                InvoiceRepository,       business logic easy testing,
                                PaymentRepository,       from data      centralized
                                MaintenanceRepository,   access         queries
                                UserRepository                          

  **Facade**       Structural   ResidentManager,         Simplify       Reduces
                                BillingManager,          complex        complexity for UI
                                MaintenanceManager       subsystem      layer, improves
                                                         interactions   maintainability

  **Strategy**     Behavioral   NotificationService      Support        Switch between
                                                         multiple       methods at
                                                         notification   runtime, easy to
                                                         delivery       add channels
                                                         methods        

  **Observer**     Behavioral   Invoice, Payment status  Notify         Automatic
                                updates                  multiple       notifications,
                                                         objects on     loose coupling
                                                         state change   with observers
  ---------------------------------------------------------------------------------------

**Pattern Integration:**

1.  **Factory Method:** ReportGenerator creates PaymentReport and
    MaintenanceReport instances transparently.

2.  **Singleton:** DatabaseConnection ensures single shared instance
    across all repositories.

3.  **Repository:** All repositories implement Repository interface;
    managers work through interface.

4.  **Facade:** Manager classes provide simplified interface
    coordinating multiple repositories and entities.

5.  **Strategy:** NotificationService switches between EmailNotification
    and SMSNotification at runtime.

6.  **Observer:** When Invoice or Payment status changes, observers
    (Resident, Admin, NotificationService) are notified.

# Task 5: Design Principles and SOLID Compliance

## 5.1 OOAD Design Principles

### Abstraction

-   **User (Abstract):** Defines common user properties without
    implementation details
-   **ReportGenerator (Abstract):** Defines report interface; subclasses
    implement specifics
-   **Repository Interface:** Abstracts data access operations from
    business logic

### Encapsulation

-   **Invoice:** Keeps attributes private; exposes controlled access
    through methods
-   **Payment:** Encapsulates payment processing logic internally
-   **DatabaseConnection:** Hides connection details; accessed only
    through public methods

### Inheritance

-   **User Hierarchy:** Admin, Resident, Accountant inherit from User
-   **ReportGenerator Hierarchy:** PaymentReport, MaintenanceReport
    inherit from ReportGenerator
-   **Repository Pattern:** All repositories implement Repository
    interface

### Polymorphism

-   **Repository Polymorphism:** Any repository substitutes for
    Repository interface
-   **ReportGenerator Polymorphism:** Different report types through
    same interface
-   **Strategy Polymorphism:** Different notification strategies through
    interface

### Cohesion & Coupling

-   **High Cohesion:** Each class has single, well-defined purpose
-   **Low Coupling:** Classes interact through interfaces, not concrete
    implementations
-   **Manager Classes:** Act as facades reducing dependencies

## 

## 5.2 SOLID Principles

  -------------------------------------------------------------------------
  **Principle**    **Application**      **Implementation**
  ---------------- -------------------- -----------------------------------
  **Single         Each class has one   ResidentManager (residents only),
  Responsibility   reason to change     BillingManager (billing only),
  (SRP)**                               MaintenanceManager (maintenance
                                        only)

  **Open/Closed    Open for extension,  New report types extend
  (OCP)**          closed for           ReportGenerator without modifying
                   modification         existing code

  **Liskov         Subclasses           Any Admin/Resident/Accountant
  Substitution     substitutable for    replaces User without breaking
  (LSP)**          parent classes       functionality

  **Interface      Clients not forced   Repository interface contains only
  Segregation      to depend on unused  necessary CRUD methods
  (ISP)**          methods              

  **Dependency     Depend on            Managers depend on Repository
  Inversion        abstractions, not    interface, not concrete
  (DIP)**          concrete             repositories
                   implementations      
  -------------------------------------------------------------------------

# 

# 

# 

# 
