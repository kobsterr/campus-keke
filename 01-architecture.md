# CAMPUS KEKE

# Proposed System Architecture and Technology Decisions

## 1. Architectural Layers and Steps

The backend of Campus Keke will be organised into five architectural
layers. Each layer performs a specific responsibility when processing a
request.

A **layer** is a part of the backend with a particular responsibility. A
**step** is an operation that happens as a request moves through the
layers.

### 1.1 The Five Architectural Layers

**1. Routes Layer**

The Routes layer determines which controller should handle an incoming
request based on its HTTP method and endpoint.

Examples: - `POST /api/bookings` - `GET /api/rides/available` -
`PATCH /api/bookings/:id/status`

**2. Middleware Layer**

Middleware processes requests before they reach the controller.

Its responsibilities include: - Authenticating users. - Checking user
roles and permissions. - Validating incoming data. - Handling errors. -
Applying request protection.

For example, middleware ensures that only an authenticated student can
request a ride.

**3. Controller Layer**

The Controller layer receives validated requests and coordinates the
appropriate backend operations.

It communicates with the relevant business logic or service functions
and sends responses back to the client.

For example, the booking controller receives a ride request and calls
the booking service to process it.

**4. Model Layer**

The Model layer represents the application's data structures and handles
communication with the database through data access operations.

It manages records such as users, drivers, vehicles, journeys and
bookings.

**5. Database Layer**

The Database layer provides persistent storage for the application.

PostgreSQL will store the platform's records and help maintain data
integrity through relationships, constraints and transactions.

### 1.2 How the Layers Work Together

A typical request follows this sequence:

``` text
Client
  |
  v
Routes
  |
  v
Middleware
  |
  v
Controller
  |
  v
Model
  |
  v
Database
  |
  v
Controller
  |
  v
Response to Client
```

The controller appears twice because it first receives the request and,
after the database operation is completed, sends the response.

### 1.3 Example: Creating a Ride Booking

Suppose a student wants to book a shared Keke ride.

  -----------------------------------------------------------------------
  Step                    Layer                   What happens
  ----------------------- ----------------------- -----------------------
  1                       Routes                  Matches
                                                  `POST /api/bookings` to
                                                  the booking controller.

  2                       Middleware              Authenticates the
                                                  student and validates
                                                  the submitted
                                                  information.

  3                       Controller              Receives the valid
                                                  request and calls the
                                                  booking service.

  4                       Model                   Prepares the data and
                                                  performs the required
                                                  database operations.

  5                       Database                Stores the booking and
                                                  applies the relevant
                                                  data constraints.

  6                       Controller              Returns the booking
                                                  result and an
                                                  appropriate HTTP
                                                  response.
  -----------------------------------------------------------------------

If the student requests more seats than the vehicle can accommodate, the
backend rejects the request instead of confirming the booking.

**Example booking request (JSON):**

``` json
{
  "rideType": "shared",
  "pickupLocation": "Main Gate",
  "destination": "Babcock Library",
  "passengerCount": 2
}
```

**Illustrative Express route and controller code:**

``` javascript
// bookingRoutes.js
const express = require("express");
const router = express.Router();

const {
  createBooking
} = require("../controllers/bookingController");

router.post("/bookings", createBooking);

module.exports = router;
```

``` javascript
// bookingController.js
const createBooking = async (req, res) => {
  try {
    const {
      rideType,
      pickupLocation,
      destination,
      passengerCount
    } = req.body;

    if (!passengerCount || passengerCount < 1) {
      return res.status(400).json({
        message: "Invalid passenger count"
      });
    }

    // Booking service processes the request.
    // It checks ride compatibility and seat availability.

    return res.status(201).json({
      message: "Booking request received"
    });

  } catch (error) {
    return res.status(500).json({
      message: "An error occurred"
    });
  }
};

module.exports = { createBooking };
```

The example illustrates how a route directs a request to a controller.
In the complete application, middleware will validate and authenticate
the request, while the booking service and model will handle the booking
rules and database operations.

### 1.4 System Architecture Diagrams

**Level 1: System Context Diagram**

The context diagram shows Campus Keke as one complete system and
illustrates how external users and services interact with it.

``` mermaid
flowchart TB
    Student["Student"]
    Driver["Registered Keke Driver"]
    Admin["System Administrator"]

    Campus["CAMPUS KEKE<br/>Campus Ride-Booking Platform"]

    Auth["Authentication Provider"]
    Notify["Notification Service"]

    Student -->|"Requests and manages rides"| Campus
    Campus -->|"Booking updates and driver details"| Student

    Driver -->|"Manages availability and bookings"| Campus
    Campus -->|"Ride requests and passenger details"| Driver

    Admin -->|"Manages users and verifies drivers"| Campus
    Campus -->|"Verification and activity records"| Admin

    Campus <-->|"Authentication and tokens"| Auth
    Campus -->|"Booking notifications"| Notify
    Notify -->|"Delivers updates"| Student
    Notify -->|"Delivers updates"| Driver
```

The main external users are students, registered Keke drivers and system
administrators.

Authentication and notification services may also be integrated to
support secure access and communication.

**Level 2: Container Diagram**

The container diagram provides a more detailed view of the system,
showing the client applications, backend server, internal components and
database.

``` mermaid
flowchart TB
    Student["Student Application"]
    Driver["Driver Application"]
    Admin["Admin Interface"]

    subgraph Backend["CAMPUS KEKE BACKEND"]
        API["Node.js + Express API Server"]

        Auth["Identity and Access"]
        Vehicle["Driver and Vehicle Management"]
        Booking["Ride and Booking Management"]
        Matching["Ride Matching"]
        Capacity["Capacity and Seat Management"]
        Fare["Fare Management"]
        Bank["Driver Payment Information"]
        Notification["Notification Management"]

        API --> Auth
        API --> Vehicle
        API --> Booking
        Booking --> Matching
        Booking --> Capacity
        Booking --> Fare
        Booking --> Bank
        Booking --> Notification
    end

    DB[("PostgreSQL Database")]
    ExternalAuth["Authentication Provider"]
    ExternalNotify["Notification Service"]

    Student -->|"HTTPS + JSON"| API
    Driver -->|"HTTPS + JSON"| API
    Admin -->|"HTTPS + JSON"| API

    Auth <-->|"Authentication"| ExternalAuth
    Notification -->|"Notification requests"| ExternalNotify

    Auth --> DB
    Vehicle --> DB
    Booking --> DB
    Matching --> DB
    Capacity --> DB
    Fare --> DB
    Bank --> DB
    Notification --> DB
```

The backend components operate within one API application and
communicate through their defined responsibilities.

The client applications communicate with the API using HTTPS and JSON.
The API communicates with PostgreSQL to retrieve and store information.

The client applications do not access the database directly. All
database operations pass through the backend.

------------------------------------------------------------------------

## 2. Components of the Backend

The components of Campus Keke are derived from the functional
requirements identified in the Product Requirements Document (PRD).

### 2.1 Identity and Access Management

Responsible for student and driver registration, login, authentication
and access permissions.

It ensures that users can only access features permitted by their
assigned roles.

### 2.2 Driver and Vehicle Management

Responsible for managing driver profiles, driver verification, vehicle
registration and vehicle availability.

It also stores the approved passenger capacity of each registered Keke.

### 2.3 Ride and Booking Management

Responsible for creating and managing ride requests and individual
passenger bookings.

It handles booking acceptance, rejection, cancellation and completion.

### 2.4 Ride Matching

Responsible for identifying potentially compatible shared rides.

It compares pickup points, destinations, travel direction and other
defined route compatibility conditions to suggest suitable journeys.

### 2.5 Capacity and Seat Management

Responsible for tracking occupied and reserved seats.

It checks the approved vehicle capacity against existing reservations
before accepting a booking.

It also handles seat allocation and release when individual bookings are
cancelled or completed.

### 2.6 Fare Management

Responsible for retrieving and displaying applicable ride fares.

It ensures that the fare presented to the student and driver follows the
platform's defined pricing rules.

### 2.7 Driver Payment Information

Responsible for securely storing and managing registered driver bank
account information.

After a booking is accepted, the system displays the relevant driver's
registered payment information to the student.

The MVP will not process payments or store student payment card
information.

### 2.8 Notification Management

Responsible for communicating important booking updates to students and
drivers.

These include booking confirmations, acceptance, rejection, cancellation
and journey completion notifications.

### Shared Backend Concerns

The following responsibilities apply across the backend components:

-   Input validation.
-   Error handling.
-   Logging.
-   Authentication and authorisation.
-   Data integrity.
-   Security and access control.

------------------------------------------------------------------------

## 3. Technology Decision

Technology selection is based on how well each technology supports the
project's requirements, the development team's existing skills,
available documentation, cost, security and maintainability.

### 3.1 Programming Language and Backend Framework

**Selected technologies: JavaScript, Node.js and Express**

Node.js allows JavaScript to run on the server side, while Express
provides a framework for building backend APIs.

Reasons for selection:

-   The development team is already learning and working with
    JavaScript.
-   JavaScript can be used for both frontend and backend development.
-   Express provides a straightforward way to create API endpoints.
-   It has extensive documentation and community support.
-   Its lightweight structure is suitable for the initial version of
    Campus Keke.

**Alternatives considered:**

  -----------------------------------------------------------------------
  Technology              Advantage               Disadvantage
  ----------------------- ----------------------- -----------------------
  Node.js + Express       Familiar JavaScript     Requires developers to
                          ecosystem and           establish their own
                          straightforward setup.  application structure.

  Rust + Axum             High performance,       Steeper learning curve 
                          memory safety and       and a smaller backend 
                          strong support for      backend ecosystem which 
                          concurrent              may slow down initial
                          operations.             development.

  Java + Spring Boot      Strong structure and    More setup and
                          enterprise              complexity for the
                          capabilities.           initial project.
  -----------------------------------------------------------------------

Node.js with Express is selected because it allows the team to focus on
implementing the platform's core features instead of learning an
entirely new programming language.

### 3.2 Database Management System

**Selected technology: PostgreSQL**

PostgreSQL is a relational database management system suitable for
applications that manage structured and interconnected information.

Reasons for selection:

-   Campus Keke has related entities such as users, drivers, vehicles,
    journeys and bookings.
-   Relationships and foreign keys help maintain data consistency.
-   Transactions help ensure that booking creation and seat reservation
    operations succeed or fail together.
-   Constraints help prevent invalid records.
-   It supports concurrent database operations.
-   It is open source and widely documented.

For example, if two students attempt to reserve the last available seat
at the same time, PostgreSQL transactions and appropriate concurrency
controls can help prevent both bookings from being confirmed.

**Alternatives considered:** MongoDB and Firebase Cloud Firestore.

PostgreSQL is preferred because the initial system relies heavily on
relationships, structured booking records and transactional seat
management.

### 3.3 API Communication

**Selected technology: REST API**

REST provides a straightforward communication method between the student
and driver applications and the backend server.

It supports HTTP methods such as:

-   **GET:** Retrieve information.
-   **POST:** Create new records or requests.
-   **PATCH:** Update existing records.
-   **DELETE:** Remove records where permitted.

JSON will be used as the primary request and response format, while
HTTPS will protect data transmitted between the clients and backend.

### 3.4 API Testing

**Selected technology: Postman**

Postman will be used to test API endpoints and verify backend responses.

It allows developers to: - Send HTTP requests. - Test API responses. -
Verify status codes. - Test authentication. - Check validation and error
handling. - Test different booking scenarios.

### 3.5 Version Control

**Selected technologies: Git and GitHub**

Git will be used to track code changes, while GitHub will support
collaborative development.

These tools allow team members to: - Work on separate branches. - Track
changes made to the code. - Review and merge completed features. -
Collaborate without constantly overwriting one another's work. -
Maintain a history of the project's development.