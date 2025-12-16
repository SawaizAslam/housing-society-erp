![](media/image1.png){width="2.506666666666667in"
height="2.506666666666667in"}

Assignment#3

> Housing Society ERP (HS-ERP)
>
> **SE-322 Software Design and Architecture**

Instructor: Engr Said Nabi

> **Submitted By:**

| Abdul Hakeem Lashari  | 2023007 |
|-----------------------|---------|
| Muhammad Sawaiz Aslam | 2023505 |
|                       |         |

**Section 1: Component Diagram**

![](media/image2.png){width="6.414583333333334in"
height="8.706944444444444in"}

The component diagram organizes the Housing Society ERP into cohesive,
high‑level components that mirror its main business capabilities and
layers. Authentication concerns are isolated in an Authentication
component, resident and unit lifecycle operations are grouped in a
Resident Management component, financial operations and reporting are
handled by a Billing/Reporting component, and maintenance workflows are
captured in a Maintenance component, while shared cross‑cutting concerns
like notifications and persistence are encapsulated in dedicated
Notification and Persistence components. Each component exposes clear
provided interfaces (such as billing services, resident management
services, or authentication services) and depends on required interfaces
(notably repository interfaces for data access and notification
services), which are shown via lollipop and socket notation. This
grouping reduces coupling, makes each part of the system replaceable,
and reflects the layered design developed in Assignment 2, so the
macro‑structure remains aligned with the underlying classes and
patterns.

**Section 2: Sequence Diagram**

![](media/image3.png){width="6.414583333333334in"
height="4.774305555555555in"}

**Most important functionality:**

\"Monthly Billing and Payments\"

The sequence diagram models the critical "Resident pays an invoice" use
case, showing how the resident, UI, billing logic, persistence layer,
and notification service collaborate from the moment the resident
selects a pending invoice until a confirmation is displayed. Starting
from the ResidentDashboard, the request is delegated to the Billing
component, which retrieves and validates the invoice via the
InvoiceRepository, creates and saves a Payment through the
PaymentRepository, and then updates the invoice status to paid using the
same data access layer. After successfully recording the transaction,
the Billing component triggers the Notification component to send a
confirmation message to the resident, and finally returns a success
response to the UI, demonstrating end‑to‑end fulfillment of the use case
across at least three distinct components with clearly defined
responsibilities.

**Section 3: Activity Diagram**

![](media/image4.png){width="6.414583333333334in"
height="6.560439632545932in"}

**Most important functionality:**

\"Monthly Billing and Payments\"

The activity diagram represents the monthly billing and payment handling
process as a flow of actions, decisions, and parallel activities across
multiple components and actors. It begins with the initiation of the
billing cycle, fetching all active residents, and then forking to
generate invoices and send invoice notifications for each resident in
parallel, before joining back and entering a loop that waits for
payments to arrive over the billing period. For each submitted payment,
the process branches based on validation results, either persisting
successful payments, updating invoice status, and sending confirmations
or issuing failure notifications and returning to the waiting state;
periodic report generation and the final step of marking unpaid invoices
as overdue are also captured. An activity diagram is suitable here
because it clearly visualizes decision points, concurrency (per‑resident
invoice generation and concurrent payments), and the distribution of
responsibilities through swimlanes for Billing, Resident Management,
Persistence, and Notification components.

**Section 4: Architectural Style and Rationale**

**Chosen architectural style**

The primary architectural style for the Housing Society ERP (HS‑ERP) is
a **Layered (n‑tier) Architecture**, organized into a Presentation
layer, a Domain (Business Logic) layer, and a Data Access (Persistence)
layer, with the UI following an MVC‑like separation between views and
application logic.​

**Why this style fits HS‑ERP**

HS‑ERP naturally decomposes into layers based on the responsibilities
you defined in Assignment 2. The Presentation layer contains the
role‑specific interfaces such
as LoginView, AdminDashboard, ResidentDashboard,
and AccountantDashboard, which handle user interaction, navigation, and
basic input validation. The Domain layer groups core business entities
and services,
including ResidentManager, BillingManager, MaintenanceManager, AuthenticationService,
and domain models like Resident, Invoice, Payment,
and MaintenanceRequest, where billing rules, maintenance workflows,
authentication logic, and reporting behavior are implemented. The Data
Access layer encapsulates persistence concerns through Repository and
its concrete implementations
(ResidentRepository, InvoiceRepository, PaymentRepository, MaintenanceRepository, UserRepository)
along with the DatabaseConnection singleton that manages connections and
transactions.​

This style fits HS‑ERP's specific needs because the system supports
multiple user roles and modules (residents, billing, maintenance,
reporting) that must share a consistent domain model while allowing the
UI and database to evolve independently. New interaction channels (e.g.,
a web or mobile front end instead of the current dashboards) can be
introduced by adding or replacing the Presentation layer without
changing domain logic, while migrating to a different database
technology primarily affects only repository implementations
and DatabaseConnection. The layered approach keeps the design
understandable for a student team while reflecting how real ERP systems
are structured.​

**Non‑functional benefits**

The layered architecture directly supports several non‑functional
requirements. **Maintainability and modifiability** are improved because
business rules are concentrated in the Domain layer: for example,
changes to billing calculations or maintenance escalation policies
mostly touch BillingManager, Invoice, Payment, or MaintenanceManager,
not the dashboards or repositories. **Testability** is enhanced by the
use of repository interfaces: domain services depend on abstractions
instead of concrete data access classes, which allows unit tests to
replace real repositories with mocks or fakes and run without a real
database. **Reusability** is supported because cross‑cutting services
like NotificationService, reporting classes
(ReportGenerator, PaymentReport, MaintenanceReport), and even managers
can be reused in different UIs or deployment environments as long as
they respect the same interfaces.​

**Relation to the chosen design patterns**

The design patterns from Assignment 2 integrate smoothly into this
layered style. The **Repository** pattern is the foundation of the Data
Access layer: all repositories implement the
common Repository interface, so domain managers
(ResidentManager, BillingManager, MaintenanceManager) depend on stable
abstractions, not on specific persistence details, which is a direct
application of the Dependency Inversion Principle.
The **Facade** pattern is realized by these manager classes, which
provide a simplified, high‑level API to the Presentation layer, hiding
the complexity of coordinating multiple entities, repositories, and
business rules. The **Factory Method** pattern in ReportGenerator allows
creating different report types such
as PaymentReport and MaintenanceReport without modifying client code,
aligning with the Open/Closed Principle inside the Domain/Reporting
sublayer.​

The **Singleton** pattern in DatabaseConnection centralizes database
configuration and connection management within the Data Access layer,
ensuring that all repositories share a single, controlled access point
to the database. The **Strategy** pattern used
in NotificationService separates notification behavior (e.g., email vs
SMS) from the business logic, so the Domain layer only depends on
the INotification abstraction while concrete strategies can be swapped
or extended without affecting other layers. Finally,
the **Observer** pattern associated with Invoice and Payment status
changes supports event‑like behavior (e.g., notifying residents, admins,
or the notification subsystem when a payment is processed or an invoice
becomes overdue) without tightly coupling domain entities to the UI or
infrastructure. Together, these patterns strengthen the layered
architecture by reducing coupling, improving extensibility, and keeping
responsibilities cleanly separated
