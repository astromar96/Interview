# Top 5 OOD Interview Questions — Full Solutions (TypeScript)

These are the most frequently asked OOD questions at top tech companies. Each includes a full walkthrough using the OODAF framework from the concepts guide.

---

## Question 1: Design a Parking Lot System

### Requirements (Clarify First)
- Multiple floors, each with parking spots
- Different spot sizes: Small, Medium, Large
- Different vehicle types: Motorcycle, Car, Truck
- Vehicles are assigned to appropriate spots
- Track which spots are occupied
- Calculate parking fees based on duration

### Core Objects
`ParkingLot`, `Floor`, `ParkingSpot`, `Vehicle`, `Ticket`, `FeeCalculator`

### UML Sketch

```
ParkingLot ◆──> Floor ◆──> ParkingSpot
                              ▲
Vehicle ──> Ticket        SmallSpot / MediumSpot / LargeSpot

Motorcycle / Car / Truck ──▷ Vehicle
```

### Full Implementation

```ts
// ─── Enums ───
enum VehicleSize {
  SMALL = "SMALL",
  MEDIUM = "MEDIUM",
  LARGE = "LARGE",
}

enum SpotSize {
  SMALL = "SMALL",
  MEDIUM = "MEDIUM",
  LARGE = "LARGE",
}

// ─── Vehicle Hierarchy ───
class Vehicle {
  public licensePlate: string;
  public size: VehicleSize;

  constructor(licensePlate: string, size: VehicleSize) {
    this.licensePlate = licensePlate;
    this.size = size;
  }

  canFitIn(spot: ParkingSpot): boolean {
    const sizeOrder: Record<SpotSize, number> = { SMALL: 0, MEDIUM: 1, LARGE: 2 };
    return sizeOrder[spot.size] >= sizeOrder[this.size];
  }
}

class Motorcycle extends Vehicle {
  constructor(licensePlate: string) {
    super(licensePlate, VehicleSize.SMALL);
  }
}

class Car extends Vehicle {
  constructor(licensePlate: string) {
    super(licensePlate, VehicleSize.MEDIUM);
  }
}

class Truck extends Vehicle {
  constructor(licensePlate: string) {
    super(licensePlate, VehicleSize.LARGE);
  }
}

// ─── Parking Spot ───
class ParkingSpot {
  public id: string;
  public size: SpotSize;
  public floorNumber: number;
  private vehicle: Vehicle | null;

  constructor(id: string, size: SpotSize, floorNumber: number) {
    this.id = id;
    this.size = size;
    this.floorNumber = floorNumber;
    this.vehicle = null;
  }

  isAvailable(): boolean {
    return this.vehicle === null;
  }

  park(vehicle: Vehicle): void {
    if (!this.isAvailable()) throw new Error("Spot is occupied");
    if (!vehicle.canFitIn(this)) throw new Error("Vehicle too large");
    this.vehicle = vehicle;
  }

  removeVehicle(): Vehicle {
    const vehicle = this.vehicle;
    if (!vehicle) throw new Error("No vehicle parked");
    this.vehicle = null;
    return vehicle;
  }
}

// ─── Floor ───
class Floor {
  public floorNumber: number;
  public spots: ParkingSpot[];

  constructor(floorNumber: number, spots: ParkingSpot[]) {
    this.floorNumber = floorNumber;
    this.spots = spots;
  }

  getAvailableSpots(vehicleSize: VehicleSize): ParkingSpot[] {
    return this.spots.filter(
      (spot) => spot.isAvailable() && new Vehicle("", vehicleSize).canFitIn(spot)
    );
  }

  findSpotForVehicle(vehicle: Vehicle): ParkingSpot | null {
    // Find the smallest available spot that fits
    const sizeOrder: Record<SpotSize, number> = { SMALL: 0, MEDIUM: 1, LARGE: 2 };
    const available = this.spots
      .filter((s) => s.isAvailable() && vehicle.canFitIn(s))
      .sort((a, b) => sizeOrder[a.size] - sizeOrder[b.size]);
    return available.length > 0 ? available[0] : null;
  }
}

// ─── Ticket ───
class Ticket {
  public vehicle: Vehicle;
  public spot: ParkingSpot;
  public entryTime: Date;
  public exitTime: Date | null;
  public paid: boolean;

  constructor(vehicle: Vehicle, spot: ParkingSpot) {
    this.vehicle = vehicle;
    this.spot = spot;
    this.entryTime = new Date();
    this.exitTime = null;
    this.paid = false;
  }

  markExit(): void {
    this.exitTime = new Date();
  }

  getDurationHours(): number {
    const exit = this.exitTime || new Date();
    return (exit.getTime() - this.entryTime.getTime()) / (1000 * 60 * 60);
  }
}

// ─── Fee Calculator (Strategy Pattern) ───
class FeeCalculator {
  calculate(ticket: Ticket): number {
    const hours = Math.ceil(ticket.getDurationHours());
    const rates: Record<SpotSize, number> = { SMALL: 2, MEDIUM: 5, LARGE: 10 };
    return hours * rates[ticket.spot.size];
  }
}

// ─── Parking Lot (Facade) ───
class ParkingLot {
  public name: string;
  public floors: Floor[];
  private activeTickets: Map<string, Ticket>;
  private feeCalculator: FeeCalculator;

  constructor(name: string, floors: Floor[]) {
    this.name = name;
    this.floors = floors;
    this.activeTickets = new Map();
    this.feeCalculator = new FeeCalculator();
  }

  parkVehicle(vehicle: Vehicle): Ticket {
    for (const floor of this.floors) {
      const spot = floor.findSpotForVehicle(vehicle);
      if (spot) {
        spot.park(vehicle);
        const ticket = new Ticket(vehicle, spot);
        this.activeTickets.set(vehicle.licensePlate, ticket);
        return ticket;
      }
    }
    throw new Error("No available spots for this vehicle");
  }

  unparkVehicle(licensePlate: string): { ticket: Ticket; fee: number } {
    const ticket = this.activeTickets.get(licensePlate);
    if (!ticket) throw new Error("Vehicle not found");
    ticket.markExit();
    const fee = this.feeCalculator.calculate(ticket);
    ticket.spot.removeVehicle();
    this.activeTickets.delete(licensePlate);
    return { ticket, fee };
  }

  getAvailability(): Array<{ floor: number; available: number; total: number }> {
    return this.floors.map((floor) => ({
      floor: floor.floorNumber,
      available: floor.spots.filter((s) => s.isAvailable()).length,
      total: floor.spots.length,
    }));
  }
}
```

### Usage Example — See It In Action

```ts
// Build the parking lot
const floor1Spots: ParkingSpot[] = [
  new ParkingSpot("F1-S1", SpotSize.SMALL, 1),
  new ParkingSpot("F1-S2", SpotSize.SMALL, 1),
  new ParkingSpot("F1-M1", SpotSize.MEDIUM, 1),
  new ParkingSpot("F1-M2", SpotSize.MEDIUM, 1),
  new ParkingSpot("F1-L1", SpotSize.LARGE, 1),
];

const floor1 = new Floor(1, floor1Spots);
const lot = new ParkingLot("Downtown Garage", [floor1]);

// Park vehicles
const myCar = new Car("ABC-123");
const myBike = new Motorcycle("MOTO-1");
const myTruck = new Truck("TRUCK-99");

const carTicket = lot.parkVehicle(myCar);
console.log(`Car parked at spot ${carTicket.spot.id}`); // F1-M1

const bikeTicket = lot.parkVehicle(myBike);
console.log(`Bike parked at spot ${bikeTicket.spot.id}`); // F1-S1

// Check availability
console.log(lot.getAvailability());
// [{ floor: 1, available: 3, total: 5 }]

// Unpark and pay
const { fee } = lot.unparkVehicle("ABC-123");
console.log(`Fee: $${fee}`);
```

### Key Design Decisions to Discuss

**✅ Strategy Pattern for fee calculation:**
The fee algorithm is a business rule that changes frequently — peak pricing, member discounts, monthly caps. By extracting it to `FeeCalculator`, you can swap in `WeekendFeeCalculator` or `MemberFeeCalculator` at runtime without touching any parking logic. The `ParkingLot` doesn't care *how* fees are computed — only that it can ask `feeCalculator.calculate(ticket)` and get a number.

**✅ Facade Pattern — `ParkingLot` as the entry point:**
Without the facade, a client would need to: (1) find a floor, (2) find a spot on that floor, (3) check vehicle fit, (4) call `spot.park()`, (5) create a ticket, (6) store the ticket. Six steps with four classes. With `lot.parkVehicle(vehicle)`, this is one call. The facade hides complexity while keeping each subsystem clean and independently testable.

**✅ Composition — ParkingLot owns Floors, Floors own Spots:**
This models reality accurately. When a parking lot closes (is destroyed), its floors and spots cease to exist — they have no meaning without the lot. This is composition (strong lifecycle coupling), not aggregation. The design makes clear that you can't move a spot from one lot to another — it belongs to its floor.

**✅ Extensibility — Adding new types requires minimal changes:**
Want to add `ElectricVehicle`? Create one new class extending `Vehicle`. Want `HandicappedSpot`? Create one new class extending `ParkingSpot`. The `canFitIn()` logic and `findSpotForVehicle()` already handle the polymorphism. Zero changes to `ParkingLot`, `Floor`, or `FeeCalculator`.

### Edge Cases to Mention
- What if the lot is full? → Throw error or add to a waiting queue
- What if someone loses their ticket? → Look up by license plate
- What happens with overnight parking? → Max daily rate cap
- Handicapped/reserved spots? → Add a `reserved` boolean and priority logic
- Electric vehicles needing charging spots? → New spot subclass with `hasCharger` flag
- Concurrent access (two cars trying for the last spot)? → Add locking/mutex logic

### Follow-up Questions Interviewers May Ask
1. "How would you add different pricing for weekends vs weekdays?" → Make `FeeCalculator` a Strategy, inject a `WeekendFeeCalculator`
2. "How would you add an entry/exit gate?" → New `Gate` class with `open()` / `close()` that interacts with `ParkingLot`
3. "How would you scale this to multiple lots in a city?" → Add a `ParkingLotManager` that aggregates lots and routes vehicles
4. "How would you handle monthly subscriptions?" → Add a `Membership` class, check membership before fee calculation
5. "How would you add a display board showing availability?" → Observer pattern — `ParkingLot` emits events, `DisplayBoard` subscribes

### Common Mistakes

**❌ Making `ParkingSpot` an enum instead of a class:**
An enum like `ParkingSpot.SMALL` is just a label — it can't track which vehicle is currently parked there, whether it's occupied, or what floor it's on. This forces that state to live elsewhere (likely on `ParkingLot` as a giant map), creating a God Object. A class lets each spot own its own state and behavior: `spot.isAvailable()`, `spot.park(vehicle)`, `spot.removeVehicle()`.

**❌ Not separating Vehicle types (using raw strings like `"motorcycle"`):**
If vehicle type is a string, you write `if (type === "motorcycle")` in 5 different places. When "motorcycle" becomes "MOTO" in the new API, you miss two occurrences and get a silent bug. With a class hierarchy (`Motorcycle extends Vehicle`), the type system enforces correctness. Adding a new vehicle type means creating one new class — not hunting string comparisons across the codebase.

**❌ Calculating fee inside `ParkingLot` directly:**
The fee calculation logic will change — weekend rates, member discounts, hourly caps. If it lives inside `ParkingLot`, every fee change requires editing the main orchestration class (violating SRP and OCP). With a dedicated `FeeCalculator`, you can swap `WeekendFeeCalculator` for `WeekdayFeeCalculator` at runtime without touching `ParkingLot`. You can also unit-test fee logic independently with specific time inputs.

**❌ Forgetting to handle "no spot fits this vehicle":**
This is a real edge case — a full parking lot on a busy day. Without explicit handling, you'd likely get a null pointer or undefined behavior when `parkVehicle()` iterates all floors and finds nothing. The correct design throws a descriptive error (`"No available spots for this vehicle"`) or returns a meaningful response, letting the caller display "Lot Full" to the user.

---

## Question 2: Design an Elevator System

### Requirements
- Building with N floors and M elevators
- Passengers request elevators from any floor (up/down)
- Passengers select destination floors inside the elevator
- Efficient scheduling algorithm
- Handle edge cases: overweight, doors, maintenance mode

### Core Objects
`Building`, `Elevator`, `Request`, `Scheduler`, `Door`, `Display`

### Full Implementation

```ts
enum Direction {
  UP = "UP",
  DOWN = "DOWN",
  IDLE = "IDLE",
}

enum ElevatorState {
  MOVING = "MOVING",
  STOPPED = "STOPPED",
  MAINTENANCE = "MAINTENANCE",
}

// ─── Request ───
class ElevatorRequest {
  public fromFloor: number;
  public direction: Direction;
  public timestamp: number;

  constructor(fromFloor: number, direction: Direction) {
    this.fromFloor = fromFloor;
    this.direction = direction;
    this.timestamp = Date.now();
  }
}

class InternalRequest {
  public toFloor: number;
  public timestamp: number;

  constructor(toFloor: number) {
    this.toFloor = toFloor;
    this.timestamp = Date.now();
  }
}

// ─── Door ───
class Door {
  private isOpen: boolean;

  constructor() {
    this.isOpen = false;
  }

  open(): void {
    this.isOpen = true;
  }

  close(): void {
    this.isOpen = false;
  }
}

// ─── Elevator ───
class Elevator {
  public id: number;
  public currentFloor: number;
  public direction: Direction;
  public state: ElevatorState;
  public capacity: number;
  public currentLoad: number;
  private door: Door;
  private destinationFloors: Set<number>;

  constructor(id: number, capacity: number = 10) {
    this.id = id;
    this.currentFloor = 1;
    this.direction = Direction.IDLE;
    this.state = ElevatorState.STOPPED;
    this.capacity = capacity;
    this.currentLoad = 0;
    this.door = new Door();
    this.destinationFloors = new Set();
  }

  addDestination(floor: number): void {
    this.destinationFloors.add(floor);
    this.updateDirection();
  }

  private updateDirection(): void {
    if (this.destinationFloors.size === 0) {
      this.direction = Direction.IDLE;
      return;
    }
    const floors = [...this.destinationFloors];
    const hasAbove = floors.some((f) => f > this.currentFloor);
    const hasBelow = floors.some((f) => f < this.currentFloor);

    if (this.direction === Direction.UP && hasAbove) return;
    if (this.direction === Direction.DOWN && hasBelow) return;
    if (hasAbove) this.direction = Direction.UP;
    else if (hasBelow) this.direction = Direction.DOWN;
    else this.direction = Direction.IDLE;
  }

  moveOneFloor(): void {
    if (this.direction === Direction.UP) this.currentFloor++;
    else if (this.direction === Direction.DOWN) this.currentFloor--;

    if (this.destinationFloors.has(this.currentFloor)) {
      this.stop();
    }
  }

  private stop(): void {
    this.state = ElevatorState.STOPPED;
    this.door.open();
    this.destinationFloors.delete(this.currentFloor);
    // Passengers board/exit
    this.door.close();
    this.updateDirection();
    if (this.destinationFloors.size > 0) {
      this.state = ElevatorState.MOVING;
    }
  }

  isAvailable(): boolean {
    return this.state !== ElevatorState.MAINTENANCE;
  }

  distanceTo(floor: number): number {
    return Math.abs(this.currentFloor - floor);
  }
}

// ─── Scheduler (Strategy Pattern) ───
class NearestElevatorScheduler {
  selectElevator(elevators: Elevator[], request: ElevatorRequest): Elevator {
    const available = elevators.filter((e) => e.isAvailable());
    if (available.length === 0) throw new Error("No elevators available");

    // Prefer: idle elevators, then elevators moving toward the request
    return available.reduce((best, curr) => {
      const bestDist = best.distanceTo(request.fromFloor);
      const currDist = curr.distanceTo(request.fromFloor);

      // Prefer idle elevators if equidistant
      if (curr.direction === Direction.IDLE && currDist <= bestDist) return curr;

      // Prefer elevators moving toward this floor in the same direction
      const movingToward =
        (curr.direction === Direction.UP && curr.currentFloor <= request.fromFloor && request.direction === Direction.UP) ||
        (curr.direction === Direction.DOWN && curr.currentFloor >= request.fromFloor && request.direction === Direction.DOWN);

      if (movingToward && currDist < bestDist) return curr;

      return currDist < bestDist ? curr : best;
    });
  }
}

// ─── Building (Facade) ───
class Building {
  public numFloors: number;
  public elevators: Elevator[];
  private scheduler: NearestElevatorScheduler;
  private pendingRequests: ElevatorRequest[];

  constructor(numFloors: number, numElevators: number) {
    this.numFloors = numFloors;
    this.elevators = Array.from(
      { length: numElevators },
      (_, i) => new Elevator(i + 1)
    );
    this.scheduler = new NearestElevatorScheduler();
    this.pendingRequests = [];
  }

  requestElevator(fromFloor: number, direction: Direction): Elevator {
    const request = new ElevatorRequest(fromFloor, direction);
    const elevator = this.scheduler.selectElevator(this.elevators, request);
    elevator.addDestination(fromFloor);
    return elevator;
  }

  selectFloor(elevatorId: number, toFloor: number): void {
    const elevator = this.elevators.find((e) => e.id === elevatorId);
    if (!elevator) throw new Error("Elevator not found");
    elevator.addDestination(toFloor);
  }

  getStatus(): Array<{
    id: number;
    floor: number;
    direction: Direction;
    state: ElevatorState;
    destinations: number[];
  }> {
    return this.elevators.map((e) => ({
      id: e.id,
      floor: e.currentFloor,
      direction: e.direction,
      state: e.state,
      destinations: [...e.destinationFloors],
    }));
  }
}
```

### Usage Example

```ts
const building = new Building(20, 3);

// Passenger on floor 5 wants to go up
const elevator = building.requestElevator(5, Direction.UP);
console.log(`Elevator ${elevator.id} dispatched to floor 5`);

// Passenger selects floor 15
building.selectFloor(elevator.id, 15);

// Check all elevator statuses
console.log(building.getStatus());
// [
//   { id: 1, floor: 1, direction: "UP", state: "STOPPED", destinations: [5, 15] },
//   { id: 2, floor: 1, direction: "IDLE", state: "STOPPED", destinations: [] },
//   { id: 3, floor: 1, direction: "IDLE", state: "STOPPED", destinations: [] }
// ]
```

### Key Design Decisions
- **Strategy Pattern** for scheduling — swap in different algorithms (LOOK, SCAN, etc.)
- **Composition** — Building owns Elevators, Elevator owns Door
- **SRP** — Scheduler is separate from Elevator logic
- **Extensibility** — Easy to add VIP elevators, express elevators, weight-based logic

### Scheduling Algorithms to Know

| Algorithm | How It Works | Pros | Cons |
|-----------|-------------|------|------|
| **FCFS** (First Come First Served) | Process requests in order received | Simple | Very inefficient |
| **Nearest Elevator** | Send the closest idle/compatible elevator | Good average wait time | Can starve distant requests |
| **SCAN (Elevator)** | Go up, serve all, then go down, serve all | Fair, no starvation | Longer wait at extremes |
| **LOOK** | Like SCAN but reverses when no more requests in current direction | More efficient than SCAN | Slightly more complex |

### Edge Cases to Mention
- Weight limit exceeded → Don't accept more passengers, skip floor
- Door sensor blocked → Retry close with timeout, then alarm
- Power failure → Move to nearest floor, open doors
- Fire mode → All elevators go to ground floor, doors open
- Maintenance mode → Take one elevator offline, redistribute load
- Simultaneous requests for different directions from same floor

### Follow-up Questions
1. "How would you add a VIP/express elevator that only stops at certain floors?" → Subclass `ExpressElevator` with a `serviceFloors` filter
2. "How would you implement a weight sensor?" → Add `currentWeight` to Elevator, reject `addPassenger()` if over capacity
3. "How would you optimize for a 100-floor building?" → Zone-based scheduling (floors 1-25 = elevators A-C, 26-50 = D-F, etc.)
4. "How would you add a display panel showing elevator positions?" → Observer pattern, each floor's `Display` subscribes to elevator position changes

### Common Mistakes

**❌ Not separating the scheduling algorithm from the elevator logic:**
If `Elevator` decides which elevator handles each request, you can never change the scheduling algorithm without editing the core `Elevator` class. Real buildings use different algorithms: SCAN for efficiency, nearest-first for low traffic, zone-based for skyscrapers. With a separate `Scheduler`, you swap algorithms by injecting a different scheduler — the `Elevator` class never changes.

**❌ Forgetting the IDLE state:**
An elevator with no destinations should stop moving and wait. Without modeling IDLE explicitly, you might have an elevator that keeps moving forever, drifts to an arbitrary floor, or throws errors when `destinationFloors` is empty. IDLE is a first-class state — it means "I'm available and waiting." It's what the scheduler uses to identify the best elevator to dispatch.

**❌ Making the elevator aware of other elevators:**
If `Elevator A` knows about `Elevator B`, you've created tight coupling between concrete instances. What if you add a third elevator? What if you remove one? Instead, only the `Scheduler` (the coordinator) knows about all elevators. `Elevator` only knows about its own state: current floor, direction, destinations. This is the Single Responsibility Principle in action.

**❌ Not modeling internal vs external requests separately:**
An external request (`ElevatorRequest`) comes from a hallway button and says "someone on floor 5 wants to go UP." An internal request (`InternalRequest`) comes from inside the elevator and says "take me to floor 15." These have different semantics: external requests let the scheduler assign any elevator; internal requests are always sent to the specific elevator you're already in. Conflating them makes the scheduling logic incorrect.

---

## Question 3: Design a Library Management System

### Requirements
- Track books, members, and librarians
- Members can search, borrow, return, and reserve books
- Each book can have multiple copies
- Fine system for overdue books
- Notifications when reserved book becomes available

### Core Objects
`Library`, `Book`, `BookCopy`, `Member`, `Librarian`, `Loan`, `Reservation`, `FineCalculator`, `NotificationService`

### Full Implementation

```ts
enum BookStatus {
  AVAILABLE = "AVAILABLE",
  BORROWED = "BORROWED",
  RESERVED = "RESERVED",
  LOST = "LOST",
}

// ─── Book (catalog info) ───
class Book {
  public isbn: string;
  public title: string;
  public author: string;
  public category: string;

  constructor(isbn: string, title: string, author: string, category: string) {
    this.isbn = isbn;
    this.title = title;
    this.author = author;
    this.category = category;
  }
}

// ─── BookCopy (physical copy) ───
class BookCopy {
  public id: string;
  public book: Book;
  public status: BookStatus;

  constructor(id: string, book: Book) {
    this.id = id;
    this.book = book;
    this.status = BookStatus.AVAILABLE;
  }

  isAvailable(): boolean {
    return this.status === BookStatus.AVAILABLE;
  }
}

// ─── Person base ───
class Person {
  public id: string;
  public name: string;
  public email: string;

  constructor(id: string, name: string, email: string) {
    this.id = id;
    this.name = name;
    this.email = email;
  }
}

// ─── Member ───
class Member extends Person {
  public membershipDate: Date;
  public borrowedCopies: BookCopy[];
  public reservations: Reservation[];
  public fines: number;
  public maxBooks: number;

  constructor(id: string, name: string, email: string, membershipDate: Date) {
    super(id, name, email);
    this.membershipDate = membershipDate;
    this.borrowedCopies = [];
    this.reservations = [];
    this.fines = 0;
    this.maxBooks = 5;
  }

  canBorrow(): boolean {
    return this.borrowedCopies.length < this.maxBooks && this.fines === 0;
  }
}

// ─── Librarian ───
class Librarian extends Person {
  constructor(id: string, name: string, email: string) {
    super(id, name, email);
  }

  addBook(library: Library, book: Book): void {
    library.addBookToCollection(book);
  }

  addBookCopy(library: Library, bookCopy: BookCopy): void {
    library.addCopyToCollection(bookCopy);
  }
}

// ─── Loan ───
class Loan {
  public member: Member;
  public bookCopy: BookCopy;
  public borrowDate: Date;
  public dueDate: Date;
  public returnDate: Date | null;

  constructor(member: Member, bookCopy: BookCopy, durationDays: number = 14) {
    this.member = member;
    this.bookCopy = bookCopy;
    this.borrowDate = new Date();
    this.dueDate = new Date(Date.now() + durationDays * 86400000);
    this.returnDate = null;
  }

  isOverdue(): boolean {
    const checkDate = this.returnDate || new Date();
    return checkDate > this.dueDate;
  }

  markReturned(): void {
    this.returnDate = new Date();
  }
}

// ─── Reservation ───
class Reservation {
  public member: Member;
  public book: Book;
  public reservationDate: Date;
  public fulfilled: boolean;

  constructor(member: Member, book: Book) {
    this.member = member;
    this.book = book;
    this.reservationDate = new Date();
    this.fulfilled = false;
  }
}

// ─── Fine Calculator ───
class FineCalculator {
  public static readonly RATE_PER_DAY: number = 0.5;

  calculate(loan: Loan): number {
    if (!loan.isOverdue()) return 0;
    const returnDate = loan.returnDate || new Date();
    const overdueDays = Math.ceil(
      (returnDate.getTime() - loan.dueDate.getTime()) / 86400000
    );
    return overdueDays * FineCalculator.RATE_PER_DAY;
  }
}

// ─── Notification Service ───
class NotificationService {
  notify(member: Member, message: string): void {
    console.log(`[EMAIL to ${member.email}]: ${message}`);
  }
}

// ─── Library (Facade) ───
class Library {
  public name: string;
  private books: Map<string, Book>;
  private copies: Map<string, BookCopy[]>;
  private loans: Loan[];
  private reservations: Reservation[];
  private fineCalculator: FineCalculator;
  private notificationService: NotificationService;

  constructor(name: string) {
    this.name = name;
    this.books = new Map();
    this.copies = new Map();
    this.loans = [];
    this.reservations = [];
    this.fineCalculator = new FineCalculator();
    this.notificationService = new NotificationService();
  }

  addBookToCollection(book: Book): void {
    this.books.set(book.isbn, book);
  }

  addCopyToCollection(bookCopy: BookCopy): void {
    if (!this.copies.has(bookCopy.book.isbn)) {
      this.copies.set(bookCopy.book.isbn, []);
    }
    this.copies.get(bookCopy.book.isbn)!.push(bookCopy);
  }

  searchByTitle(title: string): Book[] {
    return [...this.books.values()].filter((b) =>
      b.title.toLowerCase().includes(title.toLowerCase())
    );
  }

  searchByAuthor(author: string): Book[] {
    return [...this.books.values()].filter((b) =>
      b.author.toLowerCase().includes(author.toLowerCase())
    );
  }

  borrowBook(member: Member, isbn: string): Loan {
    if (!member.canBorrow()) throw new Error("Member cannot borrow");

    const copies = this.copies.get(isbn) || [];
    const available = copies.find((c) => c.isAvailable());
    if (!available) throw new Error("No copies available");

    available.status = BookStatus.BORROWED;
    const loan = new Loan(member, available);
    this.loans.push(loan);
    member.borrowedCopies.push(available);
    return loan;
  }

  returnBook(member: Member, copyId: string): { fine: number } {
    const loan = this.loans.find(
      (l) => l.bookCopy.id === copyId && !l.returnDate
    );
    if (!loan) throw new Error("Loan not found");

    loan.markReturned();
    loan.bookCopy.status = BookStatus.AVAILABLE;
    member.borrowedCopies = member.borrowedCopies.filter(
      (c) => c.id !== copyId
    );

    // Calculate fines
    const fine = this.fineCalculator.calculate(loan);
    if (fine > 0) {
      member.fines += fine;
    }

    // Check reservations
    this.fulfillReservation(loan.bookCopy.book);
    return { fine };
  }

  reserveBook(member: Member, isbn: string): Reservation {
    const book = this.books.get(isbn);
    if (!book) throw new Error("Book not found");
    const reservation = new Reservation(member, book);
    this.reservations.push(reservation);
    member.reservations.push(reservation);
    return reservation;
  }

  private fulfillReservation(book: Book): void {
    const pending = this.reservations.find(
      (r) => r.book.isbn === book.isbn && !r.fulfilled
    );
    if (pending) {
      pending.fulfilled = true;
      this.notificationService.notify(
        pending.member,
        `"${book.title}" is now available for pickup!`
      );
    }
  }
}
```

### Usage Example

```ts
// Setup
const lib = new Library("City Library");
const librarian = new Librarian("L1", "Alice", "alice@lib.com");

// Add books
const book1 = new Book("978-0-13-468599-1", "Clean Code", "Robert C. Martin", "Engineering");
librarian.addBook(lib, book1);
lib.addCopyToCollection(new BookCopy("CC-001", book1));
lib.addCopyToCollection(new BookCopy("CC-002", book1));

// Members
const member = new Member("M1", "Omar", "omar@email.com", new Date());

// Search
const results = lib.searchByTitle("Clean");
console.log(results); // [Book { title: "Clean Code", ... }]

// Borrow
const loan = lib.borrowBook(member, "978-0-13-468599-1");
console.log(`Due: ${loan.dueDate}`);
console.log(member.canBorrow()); // true (has 4 more slots)

// Return with potential fine
const { fine } = lib.returnBook(member, "CC-001");
console.log(`Fine: $${fine}`);

// Reserve when all copies are borrowed
lib.borrowBook(member, "978-0-13-468599-1"); // borrows CC-002
const member2 = new Member("M2", "Sara", "sara@email.com", new Date());
lib.reserveBook(member2, "978-0-13-468599-1");
// When Omar returns CC-002, Sara gets notified automatically
```

### Key Design Decisions
- **Book vs BookCopy separation** — distinguishes catalog metadata from physical instances
- **Observer-like notification** — when a book is returned, reservations are checked
- **SRP** — FineCalculator and NotificationService are separate classes
- **Inheritance** — Member and Librarian share Person base but have different capabilities

### Edge Cases to Mention
- What if a member already has the same book? → Block or allow (policy decision)
- What if a book is lost? → Change BookCopy status to LOST, charge replacement fee
- What if a member has unpaid fines? → Block borrowing until fines are paid
- What about renewals? → Extend `dueDate` on the Loan if no one has reserved it
- What if multiple people reserve the same book? → Queue reservations, fulfill in order (FIFO)
- What about different member tiers (student vs faculty)? → Strategy pattern for `maxBooks` and `durationDays`

### Follow-up Questions
1. "How would you add different member types with different limits?" → Use Strategy for borrowing rules, or subclass Member
2. "How would you add search by ISBN, publication year, or keyword?" → Add methods to Library or create a `SearchService` with filter/sort capabilities
3. "How would you handle e-books vs physical books?" → Abstract `BookItem` base, with `PhysicalBookCopy` and `EBookLicense` subclasses
4. "How would you track reading history / recommendations?" → New `ReadingHistory` class per member, `RecommendationEngine` that analyzes it
5. "How would you send overdue reminders?" → Scheduled job that queries all active loans, uses `NotificationService` for overdue ones

### Common Mistakes

**❌ Not separating `Book` from `BookCopy` — the most critical design mistake:**
If you model a book as a single object with an `isAvailable` flag, you can't represent "2 copies of Clean Code, one borrowed, one available." You'd need a separate tracking system anyway. The Book/BookCopy split is the natural model: `Book` is the catalog entry (ISBN, title, author — never changes), while `BookCopy` is the physical item (status, location — changes constantly). Real libraries work exactly this way.

**❌ Putting fine calculation inside `Library`:**
Fine rates are a business rule that changes (`$0.25/day` becomes `$0.50/day`, then gets a `$10 maximum cap`). If the calculation lives in `Library`, every change requires editing the main orchestration class, which also handles borrowing, returning, searching, and reservations. With `FineCalculator` as a separate class, you change the rate in one place, test it in isolation, and `Library` never needs to care how the math works.

**❌ Making `Library` directly send emails:**
Email sending means knowing SMTP servers, templates, retry logic, and delivery tracking. If `Library` handles this, it has a runtime dependency on email infrastructure. Your unit tests for `library.returnBook()` now require a live email server. With `NotificationService`, you inject a `MockNotificationService` in tests that just records calls, and switch to `SendGridNotificationService` in production — `Library` stays clean.

**❌ Forgetting that multiple members can reserve the same book:**
If only one member can reserve a book, what happens when two people want the next available copy? FIFO queue semantics are required. The design stores all reservations and uses `find()` (not `findOne()`) to get the *first* pending reservation when a copy is returned. Without this, only one person benefits from reserving while others get silently ignored.

---

## Question 4: Design a Deck of Cards (Card Game System)

### Requirements
- Standard 52-card deck
- Support shuffle, draw, reset
- Extensible for different card games (Blackjack, Poker)
- Hand management per player

### Full Implementation

```ts
enum Suit {
  HEARTS = "Hearts",
  DIAMONDS = "Diamonds",
  CLUBS = "Clubs",
  SPADES = "Spades",
}

interface Rank {
  name: string;
  value: number;
}

const RankValues: Record<string, Rank> = {
  ACE: { name: "Ace", value: 1 },
  TWO: { name: "2", value: 2 },
  THREE: { name: "3", value: 3 },
  FOUR: { name: "4", value: 4 },
  FIVE: { name: "5", value: 5 },
  SIX: { name: "6", value: 6 },
  SEVEN: { name: "7", value: 7 },
  EIGHT: { name: "8", value: 8 },
  NINE: { name: "9", value: 9 },
  TEN: { name: "10", value: 10 },
  JACK: { name: "Jack", value: 11 },
  QUEEN: { name: "Queen", value: 12 },
  KING: { name: "King", value: 13 },
};

// ─── Card ───
class Card {
  public suit: Suit;
  public rank: Rank;

  constructor(suit: Suit, rank: Rank) {
    this.suit = suit;
    this.rank = rank;
  }

  toString(): string {
    return `${this.rank.name} of ${this.suit}`;
  }
}

// ─── Deck ───
class Deck {
  private cards: Card[];

  constructor() {
    this.cards = [];
    this.initialize();
  }

  private initialize(): void {
    this.cards = [];
    for (const suit of Object.values(Suit)) {
      for (const rank of Object.values(RankValues)) {
        this.cards.push(new Card(suit, rank));
      }
    }
  }

  shuffle(): void {
    // Fisher-Yates shuffle
    for (let i = this.cards.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [this.cards[i], this.cards[j]] = [this.cards[j], this.cards[i]];
    }
  }

  draw(): Card {
    if (this.cards.length === 0) throw new Error("Deck is empty");
    return this.cards.pop()!;
  }

  drawMultiple(count: number): Card[] {
    return Array.from({ length: count }, () => this.draw());
  }

  reset(): void {
    this.initialize();
  }

  get remainingCards(): number {
    return this.cards.length;
  }
}

// ─── Hand ───
class Hand {
  private cards: Card[];

  constructor() {
    this.cards = [];
  }

  addCard(card: Card): void {
    this.cards.push(card);
  }

  removeCard(index: number): Card {
    return this.cards.splice(index, 1)[0];
  }

  clear(): void {
    this.cards = [];
  }

  toString(): string {
    return this.cards.map((c) => c.toString()).join(", ");
  }
}

// ─── Player ───
class Player {
  public name: string;
  public hand: Hand;
  public score: number;

  constructor(name: string) {
    this.name = name;
    this.hand = new Hand();
    this.score = 0;
  }
}

// ─── Abstract Game (Template Method Pattern) ───
abstract class CardGame {
  protected deck: Deck;
  protected players: Player[];

  constructor(playerNames: string[]) {
    this.deck = new Deck();
    this.players = playerNames.map((name) => new Player(name));
  }

  play(): Player | null {
    this.deck.shuffle();
    this.deal();
    this.playRounds();
    return this.determineWinner();
  }

  protected abstract deal(): void;
  protected abstract playRounds(): void;
  protected abstract determineWinner(): Player | null;
}

// ─── Blackjack Implementation ───
class BlackjackGame extends CardGame {
  constructor(playerNames: string[]) {
    super(playerNames);
  }

  private cardValue(card: Card): number {
    if (card.rank.name === "Ace") return 11;
    if (card.rank.value >= 11) return 10; // Face cards
    return card.rank.value;
  }

  private handValue(hand: Hand): number {
    let total = 0;
    let aces = 0;
    for (const card of hand.cards) {
      total += this.cardValue(card);
      if (card.rank.name === "Ace") aces++;
    }
    while (total > 21 && aces > 0) {
      total -= 10;
      aces--;
    }
    return total;
  }

  protected deal(): void {
    for (let i = 0; i < 2; i++) {
      for (const player of this.players) {
        player.hand.addCard(this.deck.draw());
      }
    }
  }

  protected playRounds(): void {
    for (const player of this.players) {
      // Simple strategy: hit until 17 or above
      while (this.handValue(player.hand) < 17) {
        player.hand.addCard(this.deck.draw());
      }
      player.score = this.handValue(player.hand);
    }
  }

  protected determineWinner(): Player | null {
    const validPlayers = this.players.filter((p) => p.score <= 21);
    if (validPlayers.length === 0) return null; // everyone busted
    return validPlayers.reduce((best, curr) =>
      curr.score > best.score ? curr : best
    );
  }
}
```

### Usage Example

```ts
// Quick Blackjack game
const game = new BlackjackGame(["Omar", "Alice", "Dealer"]);
const winner = game.play();

if (winner) {
  console.log(`Winner: ${winner.name} with score ${winner.score}`);
} else {
  console.log("Everyone busted!");
}

// See each player's hand
game.players.forEach((p) => {
  console.log(`${p.name}: ${p.hand.toString()} (Score: ${p.score})`);
});
// Omar: King of Hearts, 7 of Diamonds (Score: 17)
// Alice: Ace of Spades, 5 of Clubs, 3 of Hearts (Score: 19)
// Dealer: Queen of Diamonds, 9 of Clubs (Score: 19)

// Manual deck usage
const deck = new Deck();
deck.shuffle();
const hand = new Hand();
hand.addCard(deck.draw());
hand.addCard(deck.draw());
console.log(hand.toString()); // "3 of Clubs, Jack of Spades"
console.log(`Cards left: ${deck.remainingCards}`); // 50
```

### How to Extend — Poker Implementation Sketch

```ts
class PokerGame extends CardGame {
  private communityCards: Card[];

  constructor(playerNames: string[]) {
    super(playerNames);
    this.communityCards = [];
  }

  protected deal(): void {
    // Deal 2 cards to each player (Texas Hold'em)
    for (let i = 0; i < 2; i++) {
      for (const player of this.players) {
        player.hand.addCard(this.deck.draw());
      }
    }
  }

  protected playRounds(): void {
    // Flop (3 cards), Turn (1), River (1)
    this.communityCards.push(...this.deck.drawMultiple(3)); // flop
    this.communityCards.push(this.deck.draw()); // turn
    this.communityCards.push(this.deck.draw()); // river
    // Evaluate hands...
  }

  protected determineWinner(): Player | null {
    // Compare poker hand rankings
    // Royal Flush > Straight Flush > Four of a Kind > ...
    // This would use a HandEvaluator strategy
    return this.players[0]; // simplified
  }
}
```

### Key Design Decisions

**✅ Template Method Pattern — `CardGame` as the fixed skeleton:**
Every card game follows the same lifecycle: shuffle → deal → play rounds → determine winner. The *how* of each step differs wildly between Blackjack and Poker. `CardGame.play()` defines this skeleton once, protecting callers from game-specific details. Subclasses only implement what's truly unique to their game — they can't accidentally break the lifecycle order. Adding `PokerGame` means writing three focused methods, not reimplementing the entire game loop.

**✅ Composition — `Player` has a `Hand`, `Hand` has `Cards`:**
These lifecycles are distinct. A `Hand` is cleared between rounds; `Cards` are returned to the deck. A `Player` persists across rounds with an accumulated score. Separating them models reality: `hand.clear()` doesn't destroy the player. This is composition (hands belong to a player's current round) and aggregation (cards are borrowed from the deck, not owned by the hand).

**✅ OCP — New games don't modify `CardGame`:**
`CardGame` is a stable, tested base. `BlackjackGame` extends it. `PokerGame` extends it. Each new game is a new file — never a modification of existing code. This means you can deploy `PokerGame` to production while `BlackjackGame` continues running unchanged. The core framework stays frozen while the business adds game types.

**✅ Value objects — `Card`, `Suit`, `Rank` are immutable:**
Cards don't change state — the King of Hearts is always the King of Hearts. Making these immutable means you can safely share card references, compare them by value, and use them as hash map keys without defensive copying. There's no "a card borrowed from the deck and the same card returned" identity problem — the card is its value.

### Edge Cases to Mention
- Deck runs out of cards mid-game → Reshuffle discard pile or throw error
- Jokers (non-standard cards) → Optional `includeJokers` flag in Deck constructor
- Multiple decks (casino blackjack uses 6-8 decks) → `MultiDeck` class or `deckCount` parameter
- Card counting / deck state → Track drawn vs remaining cards
- Dealer vs player rules in Blackjack → `isDealer` flag with different `playRounds` logic

### Follow-up Questions
1. "How would you add betting?" → `BettingRound` class, `Player.wallet`, and a `Pot` class
2. "How would you rank Poker hands?" → `HandEvaluator` class with ranking methods, use Strategy pattern
3. "How would you add an AI player?" → `AIStrategy` interface with `decideAction(hand, communityCards)` method
4. "How would you support online multiplayer?" → Serialize game state, add `GameRoom` and `TurnManager`

---

## Question 5: Design an Online Shopping System (E-Commerce)

### Requirements
- Users can browse products, add to cart, and checkout
- Product catalog with categories and search
- Shopping cart with add/remove/update quantity
- Order processing with different payment methods
- Order status tracking

### Core Objects
`ProductCatalog`, `Product`, `Category`, `User`, `ShoppingCart`, `CartItem`, `Order`, `OrderItem`, `Payment`, `ShippingService`

### Full Implementation

```ts
enum OrderStatus {
  PENDING = "PENDING",
  CONFIRMED = "CONFIRMED",
  SHIPPED = "SHIPPED",
  DELIVERED = "DELIVERED",
  CANCELLED = "CANCELLED",
}

// ─── Product & Catalog ───
class Category {
  public id: string;
  public name: string;
  public subcategories: Category[];

  constructor(id: string, name: string) {
    this.id = id;
    this.name = name;
    this.subcategories = [];
  }

  addSubcategory(category: Category): void {
    this.subcategories.push(category);
  }
}

class Product {
  public id: string;
  public name: string;
  public price: number;
  public category: Category;
  public stock: number;

  constructor(id: string, name: string, price: number, category: Category, stock: number = 0) {
    this.id = id;
    this.name = name;
    this.price = price;
    this.category = category;
    this.stock = stock;
  }

  isInStock(): boolean {
    return this.stock > 0;
  }

  reduceStock(quantity: number): void {
    if (quantity > this.stock) throw new Error("Insufficient stock");
    this.stock -= quantity;
  }
}

class ProductCatalog {
  private products: Map<string, Product>;

  constructor() {
    this.products = new Map();
  }

  addProduct(product: Product): void {
    this.products.set(product.id, product);
  }

  search(query: string): Product[] {
    const q = query.toLowerCase();
    return [...this.products.values()].filter(
      (p) =>
        p.name.toLowerCase().includes(q) ||
        p.category.name.toLowerCase().includes(q)
    );
  }

  getByCategory(categoryId: string): Product[] {
    return [...this.products.values()].filter(
      (p) => p.category.id === categoryId
    );
  }

  getProduct(productId: string): Product | undefined {
    return this.products.get(productId);
  }
}

// ─── Shopping Cart ───
class CartItem {
  public product: Product;
  public quantity: number;

  constructor(product: Product, quantity: number = 1) {
    this.product = product;
    this.quantity = quantity;
  }

  get subtotal(): number {
    return this.product.price * this.quantity;
  }
}

class ShoppingCart {
  private items: Map<string, CartItem>;

  constructor() {
    this.items = new Map();
  }

  addItem(product: Product, quantity: number = 1): void {
    if (this.items.has(product.id)) {
      this.items.get(product.id)!.quantity += quantity;
    } else {
      this.items.set(product.id, new CartItem(product, quantity));
    }
  }

  removeItem(productId: string): void {
    this.items.delete(productId);
  }

  updateQuantity(productId: string, quantity: number): void {
    const item = this.items.get(productId);
    if (!item) throw new Error("Item not in cart");
    if (quantity <= 0) {
      this.removeItem(productId);
    } else {
      item.quantity = quantity;
    }
  }

  get total(): number {
    return [...this.items.values()].reduce(
      (sum, item) => sum + item.subtotal,
      0
    );
  }

  clear(): void {
    this.items.clear();
  }

  get isEmpty(): boolean {
    return this.items.size === 0;
  }

  get cartItems(): Map<string, CartItem> {
    return this.items;
  }
}

// ─── User ───
class User {
  public id: string;
  public name: string;
  public email: string;
  public address: string;
  public cart: ShoppingCart;
  public orderHistory: Order[];

  constructor(id: string, name: string, email: string, address: string) {
    this.id = id;
    this.name = name;
    this.email = email;
    this.address = address;
    this.cart = new ShoppingCart();
    this.orderHistory = [];
  }
}

// ─── Payment (Strategy Pattern) ───
abstract class PaymentMethod {
  abstract pay(amount: number): PaymentResult;
}

interface PaymentResult {
  success: boolean;
  method: string;
  amount: number;
}

class CreditCardPayment extends PaymentMethod {
  private cardNumber: string;
  private expiry: string;

  constructor(cardNumber: string, expiry: string) {
    super();
    this.cardNumber = cardNumber;
    this.expiry = expiry;
  }

  pay(amount: number): PaymentResult {
    return { success: true, method: "CreditCard", amount };
  }
}

class PayPalPayment extends PaymentMethod {
  private email: string;

  constructor(email: string) {
    super();
    this.email = email;
  }

  pay(amount: number): PaymentResult {
    return { success: true, method: "PayPal", amount };
  }
}

// ─── Order ───
class OrderItem {
  public product: Product;
  public quantity: number;
  public priceAtPurchase: number;

  constructor(product: Product, quantity: number, priceAtPurchase: number) {
    this.product = product;
    this.quantity = quantity;
    this.priceAtPurchase = priceAtPurchase;
  }

  get subtotal(): number {
    return this.priceAtPurchase * this.quantity;
  }
}

class Order {
  private static nextId: number = 1;
  public id: number;
  public user: User;
  public items: OrderItem[];
  public shippingAddress: string;
  public status: OrderStatus;
  public createdAt: Date;
  public payment: PaymentResult | null;

  constructor(user: User, items: OrderItem[], shippingAddress: string) {
    this.id = Order.nextId++;
    this.user = user;
    this.items = items;
    this.shippingAddress = shippingAddress;
    this.status = OrderStatus.PENDING;
    this.createdAt = new Date();
    this.payment = null;
  }

  get total(): number {
    return this.items.reduce((sum, item) => sum + item.subtotal, 0);
  }

  updateStatus(newStatus: OrderStatus): void {
    this.status = newStatus;
  }
}

// ─── Order Service (Facade) ───
class OrderService {
  private catalog: ProductCatalog;
  private orders: Map<number, Order>;

  constructor(catalog: ProductCatalog) {
    this.catalog = catalog;
    this.orders = new Map();
  }

  checkout(user: User, paymentMethod: PaymentMethod): Order {
    if (user.cart.isEmpty) throw new Error("Cart is empty");

    // Validate stock and create order items
    const orderItems: OrderItem[] = [];
    for (const [productId, cartItem] of user.cart.cartItems) {
      const product = this.catalog.getProduct(productId);
      if (!product || product.stock < cartItem.quantity) {
        throw new Error(`Insufficient stock for ${cartItem.product.name}`);
      }
      orderItems.push(
        new OrderItem(product, cartItem.quantity, product.price)
      );
    }

    // Create order
    const order = new Order(user, orderItems, user.address);

    // Process payment
    const paymentResult = paymentMethod.pay(order.total);
    if (!paymentResult.success) throw new Error("Payment failed");
    order.payment = paymentResult;

    // Reduce stock
    for (const item of orderItems) {
      item.product.reduceStock(item.quantity);
    }

    // Finalize
    order.updateStatus(OrderStatus.CONFIRMED);
    this.orders.set(order.id, order);
    user.orderHistory.push(order);
    user.cart.clear();

    return order;
  }

  getOrderStatus(orderId: number): { orderId: number; status: OrderStatus; total: number } {
    const order = this.orders.get(orderId);
    if (!order) throw new Error("Order not found");
    return { orderId: order.id, status: order.status, total: order.total };
  }

  cancelOrder(orderId: number): Order {
    const order = this.orders.get(orderId);
    if (!order) throw new Error("Order not found");
    if (order.status === OrderStatus.SHIPPED) {
      throw new Error("Cannot cancel shipped order");
    }
    order.updateStatus(OrderStatus.CANCELLED);
    // Restore stock
    for (const item of order.items) {
      item.product.stock += item.quantity;
    }
    return order;
  }
}
```

### Usage Example

```ts
// Setup catalog
const catalog = new ProductCatalog();
const electronics = new Category("CAT-1", "Electronics");

const laptop = new Product("P-100", "MacBook Pro", 2499, electronics, 10);
const phone = new Product("P-101", "iPhone 16", 999, electronics, 25);
catalog.addProduct(laptop);
catalog.addProduct(phone);

// User shops
const user = new User("U-1", "Omar", "omar@email.com", "123 Main St");
user.cart.addItem(laptop, 1);
user.cart.addItem(phone, 2);

console.log(`Cart total: $${user.cart.total}`); // $4497

// Search
const results = catalog.search("macbook");
console.log(results); // [Product { name: "MacBook Pro", ... }]

// Checkout
const orderService = new OrderService(catalog);
const payment = new CreditCardPayment("4111-XXXX", "12/27");
const order = orderService.checkout(user, payment);

console.log(`Order #${order.id} - Status: ${order.status}`);
// Order #1 - Status: CONFIRMED

console.log(`Laptop stock: ${laptop.stock}`); // 9 (reduced by 1)
console.log(user.cart.isEmpty); // true (cleared after checkout)
console.log(user.orderHistory.length); // 1

// Check order
console.log(orderService.getOrderStatus(order.id));
// { orderId: 1, status: "CONFIRMED", total: 4497 }

// Cancel
const cancelled = orderService.cancelOrder(order.id);
console.log(`Laptop stock after cancel: ${laptop.stock}`); // 10 (restored)
```

### Key Design Decisions

**✅ Strategy Pattern for payments — the most extensible part of the design:**
New payment providers emerge constantly (Apple Pay, Buy-Now-Pay-Later, crypto). With `PaymentMethod` as an abstract strategy, adding Stripe means creating one new class that implements `pay()`. The entire checkout flow in `OrderService.checkout()` doesn't change — it just calls `paymentMethod.pay(order.total)`. Each payment method is independently testable, independently deployable, and independently swappable.

**✅ Facade Pattern — `OrderService` hides the checkout symphony:**
The checkout process touches: cart validation, stock checking across all items, payment processing, stock reduction, order creation, cart clearing, and order history updating. Without a facade, the caller (a web controller, for example) would need to orchestrate all 7 steps. One bug in the calling code and checkout silently breaks. `OrderService.checkout()` is the single method that does it all — callers only need to provide a user and payment method.

**✅ Price snapshot — `priceAtPurchase` in `OrderItem`:**
This is the difference between a correct e-commerce system and a lawsuit. `priceAtPurchase` means: (1) your order history always shows what you actually paid, (2) a product price change never retroactively changes old orders, (3) refunds calculate correctly based on original price, not today's price. Every real e-commerce system does this — it's a requirement, not an optimization.

**✅ Separation of concerns — Cart, Order, and Payment are independent:**
`ShoppingCart` doesn't know about payment. `Order` doesn't know about the cart (it just receives a list of `OrderItem`s). `PaymentMethod` doesn't know about either. This means: you can add a "save for later" feature to `Cart` without touching `Order`. You can add order history pagination without touching `Cart`. You can add a new payment gateway without touching either.

**✅ Stock validation at checkout, not when adding to cart:**
The cart is aspirational — it's a list of things you *want*. Stock is transactional — it's about what's actually *available right now*. Validating at `addItem()` would require locking inventory for every browsing session, which would cripple availability for other customers. Validate at the transactional boundary: `checkout()`. This is how every real e-commerce platform works.

### Edge Cases to Mention
- Race condition: two users checkout the last item simultaneously → Optimistic locking or stock reservation
- Product price changes while in cart → Cart shows current price, order locks price at checkout
- Partial fulfillment → Some items in stock, others not. Split into multiple orders or reject
- Payment fails after stock is reduced → Rollback stock changes (transaction pattern)
- Coupon/discount codes → `DiscountStrategy` applied before payment
- Tax calculation → Region-based `TaxCalculator` strategy
- Shipping address different from billing → Separate `Address` objects

### Follow-up Questions
1. "How would you add a coupon system?" → `Coupon` class with `apply(cart)` method, validate expiry/usage limits
2. "How would you handle returns/refunds?" → `ReturnRequest` class, reverse stock changes, `RefundService`
3. "How would you add product reviews?" → `Review` class linked to `Product` and `User`, with rating and text
4. "How would you add a wishlist?" → `Wishlist` class on `User` with similar API to `ShoppingCart` but no checkout
5. "How would you handle inventory across multiple warehouses?" → `Warehouse` class, `InventoryService` checks availability across warehouses and selects nearest

### Common Mistakes

**❌ Not snapshotting price at purchase time — the biggest production bug:**
Imagine you add a laptop to your cart at $2,499. The retailer runs a flash sale and changes the price to $1,999. Then the sale ends and it goes back to $2,499. When you checkout, what price do you pay? If `OrderItem` stores `product.price` (a live reference), the answer is unpredictable. The fix: `OrderItem` stores `priceAtPurchase: number` — the price at the moment of checkout. Historical orders always show what the customer actually paid, not today's price.

**❌ Validating stock when adding to cart:**
The cart is an *aspiration*, not a commitment. A customer can spend 30 minutes browsing before checking out. If stock validation happens at `addItem()`, you're locking inventory that might be returned. Worse, between `addItem()` and `checkout()`, stock can change — another customer bought the last unit. The transactional moment is `checkout()` — validate there, under a lock, with a real database check. The cart is just a wish list.

**❌ Putting payment logic inside `Order`:**
`Order` represents *what was ordered* — items, prices, shipping address. Payment processing is *how it was paid* — provider, gateway, retry logic, fraud detection. Mixing them means: (1) testing order creation requires mocking payment providers, (2) adding a new payment method requires editing the `Order` class, (3) if payment logic has a bug, the entire order system is at risk. `PaymentMethod` as a Strategy keeps each concern clean.

**❌ Not handling partial checkout failures:**
What if payment succeeds but stock reduction throws an error? You've charged the customer but not reserved their items. What if email confirmation fails after a successful payment? The customer paid but has no confirmation. Production systems need to handle these atomically: either everything succeeds or everything rolls back. In interviews, mention "I'd use a transaction pattern here" — wrap the checkout steps, and on failure, reverse any completed steps (restore stock, issue refund).

**❌ Not clarifying cart persistence with the interviewer:**
Some carts are session-based (gone when you close the browser), others are persistent (survive logins, synced across devices). This is a product decision that affects your entire architecture. A session cart is a simple in-memory object on `User`. A persistent cart needs a database record. Always ask: "Should the cart persist across sessions?" before designing the data model.

---

## Question 6: Design a Tic-Tac-Toe Game

### Requirements (Clarify First)
- Two players take turns marking a 3×3 grid
- Players use X and O symbols
- A player wins by placing 3 marks in a row, column, or diagonal
- If all 9 cells are filled with no winner, the game is a draw
- The system should know whose turn it is
- **Clarifying questions to ask:** Is it always 2 players? Is the board always 3×3 (or should it be NxN)? Do we need AI opponents? Do we need persistent game history?

### Core Objects
`Board`, `Cell`, `Player`, `TicTacToeGame`, `WinChecker`, `GameResult`

### UML Sketch

```
TicTacToeGame ◆──> Board ◆──> Cell[][]
TicTacToeGame ──> Player (×2)
TicTacToeGame ──> WinChecker (Strategy)

Player ──> PlayerSymbol (enum: X | O)
Cell ──> PlayerSymbol | null

StandardWinChecker --▷ WinChecker
```

### Full Implementation

```ts
// ─── Enums ───
enum PlayerSymbol {
  X = "X",
  O = "O",
}

enum GameStatus {
  ONGOING = "ONGOING",
  WIN = "WIN",
  DRAW = "DRAW",
}

// ─── Cell ───
// Represents one square on the board.
// Responsible for: knowing if it's empty, who marked it, and rejecting double-marks.
class Cell {
  public readonly row: number;
  public readonly col: number;
  private symbol: PlayerSymbol | null;

  constructor(row: number, col: number) {
    this.row = row;
    this.col = col;
    this.symbol = null;
  }

  isEmpty(): boolean {
    return this.symbol === null;
  }

  getSymbol(): PlayerSymbol | null {
    return this.symbol;
  }

  mark(symbol: PlayerSymbol): void {
    if (!this.isEmpty()) {
      throw new Error(`Cell (${this.row}, ${this.col}) is already occupied`);
    }
    this.symbol = symbol;
  }
}

// ─── Player ───
class Player {
  public readonly name: string;
  public readonly symbol: PlayerSymbol;

  constructor(name: string, symbol: PlayerSymbol) {
    this.name = name;
    this.symbol = symbol;
  }
}

// ─── Board ───
// Responsible ONLY for storing and exposing cells.
// Does NOT know the rules of winning — that belongs to WinChecker.
class Board {
  private cells: Cell[][];
  public readonly size: number;

  constructor(size: number = 3) {
    this.size = size;
    // Build a size×size grid of empty Cells
    this.cells = Array.from({ length: size }, (_, row) =>
      Array.from({ length: size }, (_, col) => new Cell(row, col))
    );
  }

  getCell(row: number, col: number): Cell {
    if (row < 0 || row >= this.size || col < 0 || col >= this.size) {
      throw new Error(`Cell (${row}, ${col}) is out of bounds`);
    }
    return this.cells[row][col];
  }

  markCell(row: number, col: number, symbol: PlayerSymbol): void {
    this.getCell(row, col).mark(symbol);
  }

  isFull(): boolean {
    return this.cells.every(row => row.every(cell => !cell.isEmpty()));
  }

  getRow(row: number): Cell[] {
    return [...this.cells[row]];
  }

  getColumn(col: number): Cell[] {
    return this.cells.map(row => row[col]);
  }

  getMainDiagonal(): Cell[] {
    return this.cells.map((row, i) => row[i]);
  }

  getAntiDiagonal(): Cell[] {
    return this.cells.map((row, i) => row[this.size - 1 - i]);
  }

  display(): string {
    return this.cells
      .map(row => row.map(cell => cell.getSymbol() ?? ".").join(" | "))
      .join("\n" + "-".repeat(this.size * 4 - 1) + "\n");
  }
}

// ─── Win Checker — Strategy Pattern ───
// Decoupling win logic from Board and Game means we can swap algorithms:
// StandardWinChecker, ConnectFourChecker, NInARowChecker, etc.
interface WinChecker {
  check(
    board: Board,
    lastMove: { row: number; col: number; symbol: PlayerSymbol }
  ): boolean;
}

class StandardWinChecker implements WinChecker {
  check(
    board: Board,
    lastMove: { row: number; col: number; symbol: PlayerSymbol }
  ): boolean {
    const { row, col, symbol } = lastMove;

    // KEY OPTIMIZATION: only check lines that pass through the last move.
    // No need to check the entire board — saves time on large NxN boards.
    const allMatch = (cells: Cell[]): boolean =>
      cells.every(cell => cell.getSymbol() === symbol);

    if (allMatch(board.getRow(row))) return true;
    if (allMatch(board.getColumn(col))) return true;
    if (row === col && allMatch(board.getMainDiagonal())) return true;
    if (row + col === board.size - 1 && allMatch(board.getAntiDiagonal())) return true;

    return false;
  }
}

// ─── Game Result ───
interface GameResult {
  status: GameStatus;
  winner: Player | null;
}

// ─── TicTacToeGame — Game Orchestrator ───
// Responsible for: turn management, applying moves, checking win/draw, game lifecycle.
// NOT responsible for: board rendering, AI logic, move validation beyond rules.
class TicTacToeGame {
  private board: Board;
  private players: [Player, Player];
  private currentPlayerIndex: number;
  private winChecker: WinChecker;
  private gameOver: boolean;

  constructor(
    player1: Player,
    player2: Player,
    boardSize: number = 3,
    winChecker: WinChecker = new StandardWinChecker()
  ) {
    if (player1.symbol === player2.symbol) {
      throw new Error("Players must have different symbols (X vs O)");
    }
    this.board = new Board(boardSize);
    this.players = [player1, player2];
    this.currentPlayerIndex = 0; // player1 always goes first
    this.winChecker = winChecker;
    this.gameOver = false;
  }

  get currentPlayer(): Player {
    return this.players[this.currentPlayerIndex];
  }

  makeMove(row: number, col: number): GameResult {
    if (this.gameOver) {
      throw new Error("Game is already over. Start a new game.");
    }

    const player = this.currentPlayer;
    this.board.markCell(row, col, player.symbol);

    // Check win — only checks lines through the last move (efficient)
    if (this.winChecker.check(this.board, { row, col, symbol: player.symbol })) {
      this.gameOver = true;
      return { status: GameStatus.WIN, winner: player };
    }

    // Check draw — board is full with no winner
    if (this.board.isFull()) {
      this.gameOver = true;
      return { status: GameStatus.DRAW, winner: null };
    }

    // Switch turns: 0 → 1, 1 → 0
    this.currentPlayerIndex = 1 - this.currentPlayerIndex;
    return { status: GameStatus.ONGOING, winner: null };
  }

  isGameOver(): boolean {
    return this.gameOver;
  }

  displayBoard(): string {
    return this.board.display();
  }
}
```

### Usage Example

```ts
const player1 = new Player("Alice", PlayerSymbol.X);
const player2 = new Player("Bob", PlayerSymbol.O);

const game = new TicTacToeGame(player1, player2);

console.log(`${game.currentPlayer.name}'s turn`); // Alice's turn

game.makeMove(0, 0); // Alice → top-left
game.makeMove(1, 1); // Bob → center
game.makeMove(0, 1); // Alice → top-middle
game.makeMove(2, 2); // Bob → bottom-right

const result = game.makeMove(0, 2); // Alice → top-right (wins!)

console.log(game.displayBoard());
// X | X | X
// ---------
// . | O | .
// ---------
// . | . | O

if (result.status === GameStatus.WIN) {
  console.log(`${result.winner!.name} wins!`); // "Alice wins!"
}

// Try to play after game over
try {
  game.makeMove(1, 0); // throws: "Game is already over"
} catch (e: any) {
  console.log(e.message);
}

// ─── NxN variant — same classes, just different boardSize ───
const bigGame = new TicTacToeGame(player1, player2, 5); // 5×5 board
```

### Key Design Decisions

**✅ Strategy Pattern for `WinChecker` — the most interview-impressive move:**
Win logic is intentionally extracted from `Board` and `Game` into a `WinChecker` strategy. Why? Because a 3×3 game and a 5×5 "five-in-a-row" game have different win conditions, but the same board and game flow. With `WinChecker` as a strategy, you can swap `StandardWinChecker` for `NInARowChecker(5)` without changing a single line in `Board` or `TicTacToeGame`. This is a live demonstration of OCP (open for extension, closed for modification) that interviewers will notice.

**✅ Single Responsibility — Board vs Game vs WinChecker are three distinct concerns:**
- `Board` only knows how to store and display cells. It has no idea what "winning" means.
- `WinChecker` only knows how to detect a win. It doesn't track whose turn it is.
- `TicTacToeGame` only orchestrates turns and lifecycle. It doesn't touch cell internals directly.

If you put all of this into one `Game` class, you'd have a 200-line monolith that's impossible to test. Split this way, each class is testable with 5 lines of setup.

**✅ Optimize the win check — only check lines through the last move:**
A naive implementation loops over all rows, all columns, and both diagonals after every move — even if the last move was in a corner. `StandardWinChecker` only checks the row, column, and (if applicable) diagonals that include the last move's coordinates. On a 3×3 board the difference is negligible, but on a 100×100 board it's the difference between O(N) and O(N²).

**✅ `Cell` enforces the "no double-mark" rule itself:**
Rather than checking `if (board.getCell(row, col).isEmpty())` in `TicTacToeGame`, the `Cell.mark()` method throws if it's already occupied. This is **encapsulation** — the object responsible for its own data is the one that protects it. `TicTacToeGame` doesn't need to know how cells protect themselves.

**✅ `currentPlayerIndex = 1 - currentPlayerIndex` — elegant turn toggling:**
Instead of an if-else (`if (index === 0) index = 1; else index = 0;`), the formula `1 - x` toggles between 0 and 1 mathematically. It's a minor but elegant detail that shows clean thinking. Interviewers appreciate the conciseness.

### Edge Cases to Mention
- Playing after the game is over → `TicTacToeGame.makeMove()` throws immediately
- Both players given the same symbol (X and X) → Constructor throws before any moves are made
- Cell already occupied → `Cell.mark()` throws with a precise error message (row and column included)
- Out-of-bounds move → `Board.getCell()` throws with bounds checking
- 5×5 board or NxN → same classes, pass `boardSize` to constructor; `StandardWinChecker` works for any NxN 3-in-a-row, but a `NInARowChecker(n)` strategy would be needed for "N-in-a-row" variant

### Follow-up Questions
1. "How would you add an AI opponent?" → Create `AIPlayer extends Player`, override move selection with minimax algorithm; `TicTacToeGame` calls the same `makeMove(row, col)` regardless of human or AI
2. "How would you support 4×4 or 5×5 boards with 4-in-a-row to win?" → Create `NInARowChecker(n: number) implements WinChecker`; pass to `TicTacToeGame` constructor — zero other changes
3. "How would you track game history / replay?" → Command pattern — each `makeMove()` creates a `MoveCommand` stored in a history list; replay by replaying commands
4. "How would you add a tournament with multiple games?" → `Tournament` class manages a bracket of `TicTacToeGame` instances; tracks wins per player across rounds
5. "How would you handle a remote multiplayer version?" → Each `makeMove()` sends a `MoveEvent` to a server via Observer pattern; the server broadcasts to the other player's client

### Common Mistakes

**❌ Putting win-checking logic inside `Board`:**
It seems natural — the board knows all the cells, so why shouldn't it check for a win? The problem is that `Board` becomes responsible for two things: storing state AND evaluating game rules. What happens when you want a 5×5 "four-in-a-row" variant? You have to modify `Board`. What if you want to unit test win detection independently from board rendering? You can't isolate it. The fix: keep `Board` as a pure data container and delegate win logic to a `WinChecker` strategy — testable, swappable, and focused.

**❌ Checking win by scanning the entire board after every move:**
```ts
// ❌ BAD — scans all rows, all columns, both diagonals every move
checkWin(symbol: PlayerSymbol): boolean {
  for (let i = 0; i < this.size; i++) {
    if (this.getRow(i).every(cell => cell.getSymbol() === symbol)) return true;
    if (this.getColumn(i).every(cell => cell.getSymbol() === symbol)) return true;
  }
  // check diagonals...
  return false;
}
```
> ❌ **Why this is inefficient and naive:**
> - On a 3×3 board, this scans 8 lines on every move — even if the move was in a corner that can't affect 6 of those lines.
> - On a 100×100 board, this is O(N²) per move. Multiply by a long game and performance degrades fast.
> - The fix is to only check lines that pass through the *last move's coordinates* — at most 4 lines (row, column, main diagonal, anti-diagonal). This is O(N), always.

**❌ Not validating that player symbols are different:**
```ts
// ❌ BAD — both players are X, game is immediately broken
const player1 = new Player("Alice", PlayerSymbol.X);
const player2 = new Player("Bob", PlayerSymbol.X); // same symbol!
const game = new TicTacToeGame(player1, player2);   // should throw immediately
```
> ❌ **Why this causes a silent disaster:**
> Both players mark `X`. The win checker can't distinguish them. The first move immediately satisfies a row/column check on a later move. Games end incorrectly with no meaningful error. The constructor is the right place to validate invariants: "two players must have different symbols." Fail fast with a clear error — don't let broken state silently propagate.

**❌ Using raw strings `"X"` and `"O"` instead of enums:**
```ts
// ❌ BAD — raw strings, no type safety
class Cell {
  private symbol: string | null = null;
  mark(symbol: string): void { this.symbol = symbol; }
}
// Nothing stops: cell.mark("Q") or cell.mark("") or cell.mark("x") vs "X"
```
> ❌ **Why raw strings are dangerous:**
> - A typo (`"x"` vs `"X"`) compiles fine but breaks win checking at runtime — very hard to debug.
> - The function signature `mark(symbol: string)` accepts literally any string. No type-level protection.
> - TypeScript's `enum PlayerSymbol { X = "X", O = "O" }` makes invalid symbols impossible. `mark("Q")` becomes a compile-time error, not a runtime bug.

**❌ Storing `currentPlayer` as a direct object reference that gets mutated:**
```ts
// ❌ BAD — currentPlayer reassignment can cause issues if Player is mutable
this.currentPlayer = (this.currentPlayer === player1) ? player2 : player1;
```
> ❌ **Why index-based switching is better:**
> Using `currentPlayerIndex = 1 - currentPlayerIndex` to index into `this.players[index]` is cleaner: it's immune to reference equality issues, works correctly if the same player object were somehow passed twice, and is mathematically guaranteed to toggle — no chance of a conditional branch being wrong.

---

## Quick Comparison Table

| Question | Key Patterns | Core Challenge |
|----------|-------------|----------------|
| Parking Lot | Strategy, Facade, Composition | Spot assignment + fee calculation |
| Elevator | Strategy, State, Observer | Scheduling algorithm |
| Library | Facade, Observer, Inheritance | Multi-entity relationships + reservations |
| Card Game | Template Method, Composition | Extensible game framework |
| E-Commerce | Strategy, Facade, Composition | Order flow orchestration |
| Tic-Tac-Toe | Strategy, Encapsulation, SRP | Win detection + turn management |
