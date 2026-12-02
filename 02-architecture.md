# CAMPUS KEKE

# Proposed System Architecture and Technology Decisions II

## 1. Shape-of-System Decision

### 1.1 Client-Server Architecture

Campus Keke will adopt a **client-server architecture**.

In this architecture, the student and driver interfaces communicate with a central backend server. The backend receives requests, processes them, stores or retrieves information from the database, and returns responses to the users.

This approach is suitable because students and drivers need to work with the same up-to-date booking information.

For example, when a student requests a ride, the backend receives the request, checks available drivers, identifies potentially compatible ride requests, validates vehicle capacity and processes the booking. The driver can then receive the appropriate booking information through the same system.

Keeping important operations on the backend allows Campus Keke to enforce its rules consistently, including:

- Fare calculation and display.
- Booking status updates.
- Driver availability.
- Shared-ride matching.
- Seat allocation and capacity enforcement.
- Private ride exclusivity.

The backend acts as the central point responsible for enforcing these rules rather than relying on individual user interfaces.

### 1.2 System Architecture Diagram

The following diagram illustrates the proposed client-server structure.

```mermaid
flowchart TD
    S[Student Interface]
    D[Driver Interface]

    API[Backend API]
    MOD[Backend Application]
    DB[(PostgreSQL Database)]

    S -->|API Requests| API
    D -->|API Requests| API

    API --> MOD
    MOD <-->|Read and Write Data| DB

    MOD -->|Responses and Updates| API
    API --> S
    API --> D
```

**Explanation:**

1. Students and drivers interact with their respective interfaces.
2. Their requests are sent to the backend through the API.
3. The backend processes requests and applies the relevant business rules.
4. The database stores or retrieves the required information.
5. The backend returns the result to the appropriate interface.

Both interfaces communicate with the same backend, ensuring that booking and vehicle information is managed centrally.

### 1.3 Backend Structure: Modular Monolith

For the initial version, Campus Keke will use a **modular monolith**.

This means that the backend will be one application, but its code will be organised into separate modules, each responsible for a particular function.

The proposed modules include:

| Module | Responsibility |
|---|---|
| Users and Authentication | Student and driver accounts, login, verification and access control. |
| Drivers and Vehicles | Driver profiles, vehicle registration, approved passenger capacity and availability. |
| Bookings | Ride requests, pickup points, destinations, passenger information and booking status. |
| Ride Matching | Identifying compatible requests travelling in similar directions. |
| Seat and Capacity Management | Tracking occupied and reserved seats and preventing overbooking. |
| Fare Management | Calculating and displaying the applicable fare. |
| Driver Payment Information | Securely storing and displaying the accepted driver's registered bank account details. |
| Notifications | Communicating booking updates to students and drivers. |

These modules operate within one backend application. They are not independently deployed microservices.

A modular monolith is a practical starting point because it keeps deployment and maintenance relatively simple while allowing the code to remain organised.

If the platform grows significantly, the team can review whether any module needs to be separated into its own service.

### 1.4 Why Not Microservices Initially?

Microservices divide an application into independently deployable services that communicate through defined interfaces.

Although this approach can support independent development and scaling, it also introduces additional responsibilities, including:

- Managing communication between services.
- Handling distributed data consistency.
- Deploying and monitoring multiple services.
- Managing service failures and network delays.
- Maintaining additional infrastructure.

For the initial Campus Keke MVP, these requirements may introduce unnecessary complexity.

A modular monolith allows the team to establish clear boundaries between backend functions without having to manage multiple independently deployed services.

Microservices can be reconsidered if Campus Keke expands to multiple campuses or develops specific requirements that justify independently deployed services.

---

## 2. Database Decision and Hosting

### 2.1 Database: PostgreSQL

Campus Keke will use **PostgreSQL** as its proposed relational database.

The platform will store related information, including:

- Student accounts.
- Driver profiles and verification information.
- Registered vehicles and passenger capacities.
- Campus pickup and destination locations.
- Journeys and bookings.
- Seat reservations.
- Fare information.
- Driver bank account details.
- Notification records.

PostgreSQL is a relational database. This means information can be organised into related tables.

For example, one student can make several bookings, one driver can operate a registered vehicle, and several individual bookings can belong to one shared journey.

PostgreSQL also supports database transactions. This is important when several students request seats at the same time.

The system must update seat availability consistently and prevent the same available seat from being allocated to multiple bookings.

The backend should check the vehicle's configured passenger capacity before confirming a shared ride.

Other relational databases, such as MySQL, could also be considered. However, PostgreSQL is the current recommendation because it supports the related records and transaction-based operations required by the platform.

### 2.2 Example: Why Database Transactions Matter

Assume a Keke has three approved passenger seats.

Two students request the remaining available seat at almost the same time.

Without proper capacity validation and transaction handling, the backend might accidentally confirm both requests.

This would result in more passengers being assigned to a vehicle than its approved capacity allows.

To prevent this, the backend must:

1. Check the vehicle's current occupied and reserved seats.
2. Confirm that sufficient capacity remains.
3. Reserve the requested seat.
4. Update the booking status.
5. Ensure that the operation cannot conflict with another simultaneous reservation.

These operations should be handled consistently using a database transaction and appropriate concurrency controls.

The transaction ensures that the reservation and booking update succeed together or are rolled back if the operation cannot be completed.

This is one of the reasons a relational database with transaction support is suitable for Campus Keke.

### 2.3 Database Hosting: Managed PostgreSQL

The team recommends using a **managed PostgreSQL hosting service** rather than setting up and maintaining its own database server.

With managed hosting, an external provider operates the database infrastructure and provides a connection for the Campus Keke backend.

This approach allows the team to spend more time developing and testing the platform instead of managing database infrastructure.

Depending on the provider and selected plan, managed hosting may also provide:

- Automated backups.
- Database updates and maintenance.
- Monitoring.
- Security configurations.
- Database recovery options.

These features and their costs must be checked before selecting a provider.

The trade-off is that the project will depend on an external provider and may face usage limits or charges as it grows.

The team has selected the managed-hosting approach but has not yet selected a specific provider.

---

## 3. Build Versus Buy Decisions

The team will build the features that make Campus Keke a distinct campus ride-booking platform.

For general services that already exist, the team will consider integrating suitable providers instead of creating those services independently.

### 3.1 What We Should Build

| Feature | Description | Reason |
|---|---|---|
| Student Ride Booking | Allows students to select campus pickup and destination points, enter passenger counts and request rides. | Core functionality of the platform. |
| Driver Management | Manages driver profiles, verification details, vehicle registration and availability. | Ensures that only registered drivers can receive requests. |
| Shared-Ride Matching | Identifies students travelling in compatible directions and suggests suitable shared journeys. | Main differentiating feature of Campus Keke. |
| Seat and Capacity Management | Tracks occupied and reserved seats and prevents bookings from exceeding approved vehicle capacity. | Prevents overbooking and maintains data integrity. |
| Fare Management | Calculates and displays applicable fares according to agreed fare rules. | Allows students and drivers to understand the fare before confirmation. |
| Booking Management | Manages booking details and statuses, including requested, accepted, declined, completed and cancelled. | Maintains accurate booking records. |
| Driver Payment Information | Securely stores and displays the accepted driver's registered bank account details. | Supports direct payment outside the application in the MVP. |

Building these features ourselves gives the team control over the platform's booking rules and allows the implementation to follow the requirements established in the PRD.

### 3.2 What We Should Buy or Integrate

| Service | Proposed approach | Reason |
|---|---|---|
| Database Hosting | Managed PostgreSQL provider. | Reduces the maintenance required to operate a database server. |
| Application Hosting | External application hosting platform. | Provides an environment to run and deploy the backend. |
| Push Notifications | Consider an existing notification service. | Avoids building and maintaining a complete notification delivery infrastructure. |
| Mapping and Location Services | Consider an existing mapping provider in a future version. | Supports GPS-based location selection, live tracking and advanced route features if introduced. |

For the initial MVP, the system can use a predefined directory of recognised campus locations instead of depending on an external mapping service.

Basic booking-status updates can also be implemented within the application before introducing an external push notification service.

Using these services does not mean buying a complete ride-booking application. Campus Keke will still be developed by the team. External providers will only be used for supporting infrastructure and services where integration is more practical than building and maintaining the functionality ourselves.

### 3.3 Features Outside the Initial MVP

The following should remain outside the first MVP unless research and available development time justify their inclusion:

- In-app payment processing.
- Live GPS tracking.
- Advanced route optimisation.
- Scheduled bookings.
- Fare negotiation.
- Urgent booking priority and additional urgent fees.
- Luggage surcharges.
- In-app chat.
- Ratings and reviews.

These features may be considered in future versions after validating their usefulness, technical requirements and operational feasibility.

**Payment approach:** The MVP will display the accepted driver's registered bank account details for direct payment outside the application. It will not process payments or maintain in-app payment transaction statuses.

---

## 4. Example: How the Architecture Works in Practice

Consider a situation where two students want to travel in compatible directions.

- Student A requests a ride from the Library to the Cafeteria.
- Student B requests a ride from the Library to the Cafeteria.
- A registered driver has a Keke with three approved passenger seats.
- The driver is currently available.

The system processes the requests as follows:

1. **Request Submission:** Both students submit their ride requests through the student interface.
2. **Backend Processing:** The backend receives the requests and validates the submitted information.
3. **Ride Matching:** The matching module identifies that the students have compatible pickup and destination points.
4. **Capacity Check:** The capacity module checks that the vehicle has enough available seats for both students.
5. **Driver Review:** The driver receives the compatible ride suggestion and reviews the details.
6. **Acceptance and Reservation:** The driver accepts the requests. The backend records the bookings and reserves two passenger seats.
7. **Confirmation:** Both students receive booking confirmations and can view the accepted driver's registered bank account details.
8. **Journey Updates:** The driver updates the status of each passenger's booking as the journey progresses. When one passenger completes their trip, their booking is updated independently.

This example demonstrates how the different backend modules work together while the system maintains accurate booking and capacity information.

### 4.1 Booking Workflow Diagram

```mermaid
flowchart TD
    A[Student submits ride request]
    B[Backend validates request]
    C{Valid request?}
    D[Reject request and return error]
    E[Search for compatible rides]
    F[Check vehicle capacity]
    G{Enough seats available?}
    H[Return unavailable result]
    I[Present suggestion to driver]
    J{Driver accepts?}
    K[Update booking as declined]
    L[Recheck capacity and reserve seats]
    M[Confirm booking]
    N[Notify student]
    O[Update individual booking status]
    P[Release seats when passenger completes trip]

    A --> B --> C
    C -- No --> D
    C -- Yes --> E --> F --> G
    G -- No --> H
    G -- Yes --> I --> J
    J -- No --> K
    J -- Yes --> L --> M --> N --> O --> P
```

**Important:** The backend must recheck capacity when a driver accepts a request because availability may change between the initial matching suggestion and final acceptance.

---

## 5. Summary of Decisions

| Area | Decision | Reason |
|---|---|---|
| System Shape | Client-server architecture | Students and drivers use shared booking information managed by one central backend. |
| Backend Structure | Modular monolith | Keeps the first version simpler to develop and manage while organising features into modules. |
| Database | PostgreSQL | Supports related data, transactions and data integrity. |
| Database Hosting | Managed PostgreSQL hosting | Reduces the database-server maintenance handled by the team. |
| Build | Booking, driver management, ride matching, seat management, fare handling and driver payment information. | These are the core functions that make Campus Keke useful. |
| Buy or Integrate | Application hosting, managed database hosting, and optional notification and mapping services. | Uses existing services for supporting infrastructure and functionality instead of recreating them. |
| Payment Approach | Direct payment outside the application. | Matches the current MVP requirement to display driver bank details without processing in-app payments. |

---

## 6. Items for the Team to Confirm

Before implementation, the team should agree on the following details:

- The specific managed PostgreSQL and application-hosting providers.
- The mapping and notification providers, if required.
- The approved standard fare and whether both vehicle categories use the same fare.
- The passenger capacity to configure for each type of Keke.
- The rules for deciding whether students' routes are compatible for a shared ride.
- The driver-verification process.
- The secure handling and verification of driver bank account details.
- The procedure for handling cancellations, rejected requests and no-shows.
- The acceptable detour for shared journeys.

These are implementation choices and operational rules that still need team agreement. They are not presented as decisions that have already been finalised.
