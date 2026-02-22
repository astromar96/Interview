# Object-Oriented Design — Core Concepts Study Guide

## Table of Contents

1. [The Four Pillars of OOP](#the-four-pillars-of-oop)
2. [SOLID Principles](#solid-principles)
3. [UML Class Diagrams](#uml-class-diagrams)
4. [Relationships Between Objects](#relationships-between-objects)
5. [Interview Approach Framework](#interview-approach-framework)

---

## The Four Pillars of OOP

### 1. Encapsulation

Bundling data (properties) and the methods that operate on that data into a single unit (class), and restricting direct access to some of the object's internals.

```ts
class BankAccount {
  private balance: number;

  constructor(initialBalance: number) {
    this.balance = initialBalance;
  }

  deposit(amount: number): void {
    if (amount <= 0) throw new Error("Deposit must be positive");
    this.balance += amount;
  }

  withdraw(amount: number): void {
    if (amount > this.balance) throw new Error("Insufficient funds");
    this.balance -= amount;
  }

  getBalance(): number {
    return this.balance;
  }
}
```

**Why it matters in interviews:** Demonstrates you understand data hiding, validation at boundaries, and exposing only what's necessary.

**Real-world analogy:** A TV remote — you press buttons (public interface) without knowing the circuit board logic inside (private implementation).

**Common interview question:** "What's the difference between encapsulation and abstraction?"
- Encapsulation is about **restricting access** to internal state (data hiding).
- Abstraction is about **simplifying complexity** by exposing only what matters.
- They work together: encapsulation is the mechanism, abstraction is the goal.

**Access levels in TypeScript:**

```ts
class Example {
  public publicField: string = "anyone can read";     // public (default)
  private privateField: string = "only this class";   // private
  protected protectedField: string = "subclasses too";  // protected
}
```

**Getters and setters — controlled access with validation:**

```ts
class Temperature {
  private celsius: number;

  constructor(celsius: number) {
    this.celsius = celsius; // uses the setter
  }

  get celsiusValue(): number {
    return this.celsius;
  }

  set celsiusValue(value: number) {
    if (value < -273.15) throw new Error("Below absolute zero");
    this.celsius = value;
  }

  get fahrenheit(): number {
    return this.celsius * 9 / 5 + 32;
  }

  set fahrenheit(value: number) {
    this.celsius = (value - 32) * 5 / 9;
  }
}

const temp = new Temperature(100);
console.log(temp.fahrenheit); // 212
temp.fahrenheit = 32;
console.log(temp.celsiusValue);    // 0
```

---

### 2. Abstraction

Hiding complex implementation details and exposing only the essential interface. Users interact with a simplified model.

```ts
class CoffeeMachine {
  private waterLevel: number = 0;
  private beanLevel: number = 0;

  // Complex internals hidden
  private grindBeans(): void { /* ... */ }
  private heatWater(): void { /* ... */ }
  private brew(): string { return "coffee"; /* ... */ }

  // Simple public interface
  public makeCoffee(type: string): string {
    this.grindBeans();
    this.heatWater();
    return this.brew();
  }
}
```

**Why it matters in interviews:** Shows you can design clean APIs that hide complexity from consumers.

**Real-world analogy:** Driving a car — you use the steering wheel and pedals (abstract interface) without understanding the combustion engine, transmission, or fuel injection system.

**Abstraction layers in practice:**

```ts
// LOW LEVEL — consumer has to know too much
class Database {
  connect(host: string, port: number, user: string, password: string, dbName: string): void { /* ... */ }
  query(sql: string): any { /* ... */ }
  disconnect(): void { /* ... */ }
}

// ABSTRACTED — consumer only needs to know intent
class UserRepository {
  private db: Database;

  constructor(db: Database) {
    this.db = db;
  }

  findById(id: number): any {
    // All the SQL complexity is hidden
    return this.db.query(`SELECT * FROM users WHERE id = ${id}`);
  }

  findByEmail(email: string): any {
    return this.db.query(`SELECT * FROM users WHERE email = '${email}'`);
  }

  save(user: any): any {
    // Consumer doesn't need to know INSERT vs UPDATE
    if (user.id) {
      return this.db.query(`UPDATE users SET ...`);
    }
    return this.db.query(`INSERT INTO users ...`);
  }
}
```

**Abstract classes and interfaces in TypeScript:**

TypeScript has native support for abstract classes and interfaces:

```ts
// Abstract class — cannot be instantiated directly
abstract class AbstractShape {
  abstract area(): number;

  // Concrete method — shared by all subclasses
  describe(): string {
    return `${(this.constructor as Function).name} with area ${this.area().toFixed(2)}`;
  }
}

// Interface — a contract for shape implementations
interface Serializable {
  serialize(): string;
  deserialize(data: string): void;
}

// Concrete implementation
class Circle extends AbstractShape implements Serializable {
  constructor(private radius: number) {
    super();
  }

  area(): number {
    return Math.PI * this.radius ** 2;
  }

  serialize(): string {
    return JSON.stringify({ type: "Circle", radius: this.radius });
  }

  deserialize(data: string): void {
    const obj = JSON.parse(data);
    this.radius = obj.radius;
  }
}
```

---

### 3. Inheritance

A mechanism where a new class (child/subclass) derives properties and behavior from an existing class (parent/superclass).

```ts
class Vehicle {
  public make: string;
  public model: string;
  public year: number;

  constructor(make: string, model: string, year: number) {
    this.make = make;
    this.model = model;
    this.year = year;
  }

  start(): string {
    return `${this.make} ${this.model} engine started`;
  }
}

class ElectricVehicle extends Vehicle {
  public batteryCapacity: number;

  constructor(make: string, model: string, year: number, batteryCapacity: number) {
    super(make, model, year);
    this.batteryCapacity = batteryCapacity;
  }

  start(): string {
    return `${this.make} ${this.model} motor silently activated`;
  }

  charge(): string {
    return `Charging ${this.batteryCapacity}kWh battery...`;
  }
}
```

**When to use:** "Is-a" relationships. An ElectricVehicle **is a** Vehicle.

**When NOT to use:** Don't force inheritance for code reuse alone — prefer composition.

**Real-world analogy:** Biological taxonomy — a Dog *is an* Animal, a Poodle *is a* Dog. Properties cascade down the hierarchy.

**The Fragile Base Class Problem (why deep hierarchies are dangerous):**

```ts
// DANGEROUS — deep inheritance creates tight coupling
class Animal { }
class Mammal extends Animal { }
class Dog extends Mammal { }
class GuideDog extends Dog { }
class PoliceDog extends Dog { }
// Changing anything in Animal ripples through EVERYTHING
```

> ❌ **Why deep inheritance hierarchies are fragile and dangerous:**
> - **Ripple effect from the top:** Change one method in `Animal` and you've potentially broken `Mammal`, `Dog`, `GuideDog`, and `PoliceDog` — 4 classes affected by one change you might not even own.
> - **The hierarchy is a rigid contract:** What if a `GuideDog` needs to sometimes bark differently from a regular `Dog`? You either violate LSP, override in unexpected ways, or add a flag that breaks the abstraction.
> - **Multiple behavior combinations are impossible:** What if you need a `PoliceGuideDog` that both guides and searches? TypeScript has no multiple inheritance. Deep hierarchies trap you.
> - **Testing cascades:** Testing `GuideDog` effectively means understanding the full chain: `Animal → Mammal → Dog → GuideDog`. A test for `GuideDog` that fails might be broken in `Animal`.
> - **New developers are afraid to touch it:** Once a hierarchy grows to 4+ levels, developers stop refactoring it because they fear unexpected breakage. Technical debt crystallizes.

```ts
// BETTER — shallow hierarchies + composition
interface Behavior {
  name: string;
  execute(): string;
}

class Dog {
  private breed: string;
  private behaviors: Behavior[];

  constructor(breed: string, behaviors: Behavior[] = []) {
    this.breed = breed;
    this.behaviors = behaviors;
  }

  perform(action: string): string {
    const behavior = this.behaviors.find((b) => b.name === action);
    if (behavior) return behavior.execute();
    throw new Error(`${this.breed} doesn't know how to ${action}`);
  }
}

class GuideBehavior implements Behavior {
  public name: string = "guide";
  execute(): string { return "Guiding the owner safely"; }
}

class SearchBehavior implements Behavior {
  public name: string = "search";
  execute(): string { return "Searching for suspects"; }
}

const guideDog = new Dog("Labrador", [new GuideBehavior()]);
const policeDog = new Dog("German Shepherd", [new SearchBehavior()]);
```

> ✅ **Why composition with behaviors is flexible and safe:**
> - **Behaviors are independent, testable components:** `GuideBehavior` can be tested completely in isolation — no need to set up an entire dog. `SearchBehavior` has no awareness of `GuideBehavior`.
> - **Combine freely at runtime:** `new Dog("Rex", [new GuideBehavior(), new SearchBehavior()])` creates a dog that guides AND searches — something impossible with single inheritance.
> - **Change a behavior without touching Dog:** Need `GuideBehavior` to warn about obstacles? Edit only `GuideBehavior`. The `Dog` class, `SearchBehavior`, and all other behaviors are completely unaffected.
> - **No ripple effects:** There is no base class that could break everything. Each behavior is independent. Adding `TrackBehavior` is a new file — not a modification of any existing code.
> - **Self-documenting:** `new Dog("Rex", [new GuideBehavior()])` — a reader immediately understands what this dog can do without reading class definitions.

**Method Resolution Order (MRO) — how TypeScript resolves method calls:**

```ts
class A {
  greet(): string { return "Hello from A"; }
}

class B extends A {
  greet(): string { return "Hello from B"; }
}

class C extends B {
  // No greet() defined — uses B's version
}

new C().greet(); // "Hello from B" — walks up: C → B (found!)
```

**`super` keyword — calling parent methods:**

```ts
class Animal {
  private name: string;

  constructor(name: string) {
    this.name = name;
  }

  speak(): string {
    return `${this.name} makes a sound`;
  }
}

class Dog extends Animal {
  private breed: string;

  constructor(name: string, breed: string) {
    super(name); // MUST call super() before using 'this'
    this.breed = breed;
  }

  speak(): string {
    const parentSays = super.speak(); // call parent version
    return `${parentSays} — specifically, a bark!`;
  }
}

new Dog("Rex", "Husky").speak();
// "Rex makes a sound — specifically, a bark!"
```

---

### 4. Polymorphism

The ability for different classes to be treated through the same interface, while each class provides its own implementation.

```ts
abstract class Shape {
  abstract area(): number;
}

class Circle extends Shape {
  constructor(private radius: number) {
    super();
  }

  area(): number {
    return Math.PI * this.radius ** 2;
  }
}

class Rectangle extends Shape {
  constructor(private width: number, private height: number) {
    super();
  }

  area(): number {
    return this.width * this.height;
  }
}

// Polymorphic usage — same interface, different behavior
function printArea(shape: Shape): void {
  console.log(`Area: ${shape.area()}`);
}

printArea(new Circle(5));       // Area: 78.54...
printArea(new Rectangle(4, 6)); // Area: 24
```

**Why it matters in interviews:** Core to extensible systems. New shapes can be added without modifying existing code.

**Real-world analogy:** A power outlet — any device with the right plug (interface) can be plugged in. The outlet doesn't care if it's a lamp, a phone charger, or a toaster.

**Two types of polymorphism:**

1. **Compile-time (overloading)** — same method name, different parameters. TypeScript supports method overloading:

```ts
class Calculator {
  add(a: number, b: number): number;
  add(a: number[]): number;
  add(...args: any[]): number {
    if (args.length === 2 && typeof args[0] === "number") {
      return args[0] + args[1]; // add two numbers
    }
    if (Array.isArray(args[0])) {
      return args[0].reduce((sum: number, n: number) => sum + n, 0); // add array
    }
    throw new Error("Unsupported arguments");
  }
}

const calc = new Calculator();
calc.add(2, 3);         // 5
calc.add([1, 2, 3, 4]); // 10
```

2. **Runtime (overriding)** — subclass provides a different implementation of a parent method. This is the most important type for OOD interviews:

```ts
abstract class PaymentProcessor {
  abstract process(amount: number): { provider: string; amount: number; status: string };

  // Common behavior
  generateReceipt(amount: number): string {
    return `Receipt: $${amount} processed via ${(this.constructor as Function).name}`;
  }
}

class StripeProcessor extends PaymentProcessor {
  process(amount: number): { provider: string; amount: number; status: string } {
    return { provider: "Stripe", amount, status: "charged" };
  }
}

class SquareProcessor extends PaymentProcessor {
  process(amount: number): { provider: string; amount: number; status: string } {
    return { provider: "Square", amount, status: "charged" };
  }
}

// Polymorphic — the caller doesn't know or care which processor
function handlePayment(processor: PaymentProcessor, amount: number): any {
  const result = processor.process(amount);
  const receipt = processor.generateReceipt(amount);
  return { result, receipt };
}

handlePayment(new StripeProcessor(), 99.99);
handlePayment(new SquareProcessor(), 49.99);
```

**Duck typing in TypeScript** — "If it walks like a duck and quacks like a duck..."

```ts
interface Quackable {
  quack(): string;
  swim(): string;
}

class Duck implements Quackable {
  quack(): string { return "Quack!"; }
  swim(): string { return "Swimming..."; }
}

class Person implements Quackable {
  quack(): string { return "I'm quacking like a duck!"; }
  swim(): string { return "I'm swimming!"; }
}

// Both work because both implement Quackable
function makeDuckDo(duck: Quackable): void {
  console.log(duck.quack());
  console.log(duck.swim());
}

makeDuckDo(new Duck());   // works
makeDuckDo(new Person()); // also works — duck typing!
```

---

## SOLID Principles

### S — Single Responsibility Principle (SRP)

> A class should have only one reason to change.

```ts
// BAD — UserService does too many things
class UserService {
  createUser(data: any): void { /* ... */ }
  sendWelcomeEmail(user: any): void { /* ... */ }
  generateReport(user: any): void { /* ... */ }
}
```

> ❌ **Why this BAD `UserService` hurts you in the real world:**
> - **3 different reasons to change:** If the email provider switches from SendGrid to Mailgun, you must edit `UserService`. If report format changes from HTML to PDF, you must edit `UserService`. If user validation rules change, you must edit `UserService`. One class = three separate reasons a developer will touch it.
> - **Untestable in isolation:** Writing a unit test for `createUser()` forces you to mock the email server AND stub the report generator — two completely unrelated concerns. Your tests become fragile and slow.
> - **Team collision:** If three developers each own one of these features, they'll constantly be editing the same file and merging conflicts. Code ownership is unclear.
> - **Hidden blast radius:** A bug introduced while refactoring the report generation code can accidentally break user creation in production. The class has no boundaries.
> - **The God Class trap:** New developers will keep adding unrelated methods here because "it's already in UserService" — the class only grows larger over time.

```ts
// GOOD — Each class has one responsibility
class UserService {
  createUser(data: any): void { /* ... */ }
}

class EmailService {
  sendWelcomeEmail(user: any): void { /* ... */ }
}

class ReportService {
  generateReport(user: any): void { /* ... */ }
}
```

> ✅ **Why the split into three classes is GOOD:**
> - **Single reason to change each:** Switching email providers only touches `EmailService`. The `UserService` class is literally incapable of being broken by email changes — it doesn't even know email exists.
> - **Blazing fast, focused tests:** Unit testing `UserService.createUser()` needs zero email or report setup. Each class can be tested with a minimal, fast, focused test suite.
> - **Clear team ownership:** Each class has a clear owner. `ReportService` can even be extracted into its own microservice later without affecting user logic at all.
> - **Open for growth:** Need to add `SlackNotificationService`? Create a new class. Need a `CSVReportService`? Create a new class. Existing classes stay untouched.

---

### O — Open/Closed Principle (OCP)

> Classes should be open for extension but closed for modification.

```ts
// BAD — Must modify PaymentProcessor every time a new payment type is added
class PaymentProcessorBad {
  process(method: string, amount: number): string {
    if (method === "credit") {
      return `Charged $${amount} to credit card`;
    } else if (method === "paypal") {
      return `Sent $${amount} via PayPal`;
    }
    // Adding crypto? You MUST come back here and add another else-if.
    // Every change risks breaking the existing credit/paypal logic.
    throw new Error("Unknown payment method");
  }
}
```

> ❌ **Why this BAD version violates OCP:**
> - **The class must be modified for every new feature:** Adding cryptocurrency payments means opening a file that already works and risking a regression in the credit card path. The class is never "done."
> - **Conditional explosion:** Start with 2 payment types and you have 2 branches. After 5 payment providers, you have an if-else chain that's hard to read, harder to test, and impossible to understand at a glance.
> - **Testing amplification:** Every time you add a new branch, you need to re-test all previous branches to ensure nothing broke. The test surface grows with every feature.
> - **Deployment risk:** Deploying a new payment method means deploying the entire `PaymentProcessorBad` class, which also contains your credit card logic — a high-stakes, already-working feature.

```ts
// GOOD — New payment methods don't require modifying existing code
interface Payment {
  pay(amount: number): string;
}

class PaymentProcessor {
  process(paymentMethod: Payment, amount: number): string {
    return paymentMethod.pay(amount);
  }
}

class CreditCardPayment implements Payment {
  pay(amount: number): string { return `Charged $${amount} to credit card`; }
}

class PayPalPayment implements Payment {
  pay(amount: number): string { return `Sent $${amount} via PayPal`; }
}

// Adding a new payment method — no changes to PaymentProcessor
class CryptoPayment implements Payment {
  pay(amount: number): string { return `Transferred $${amount} in crypto`; }
}
```

> ✅ **Why this GOOD version follows OCP:**
> - **`PaymentProcessor` is closed:** It never changes. It has been written, tested, and deployed — it stays that way even as the business adds 10 more payment providers.
> - **Extension is just a new file:** Adding `CryptoPayment` means creating a new class. Zero risk to existing code. Zero chance of breaking credit card or PayPal paths.
> - **Each strategy is independently testable:** You can unit test `CryptoPayment.pay()` completely in isolation, without touching or even importing `PaymentProcessor`.
> - **Scales to teams:** Different teams can own different payment implementations, all conforming to the same `Payment` interface. No merge conflicts, no coordination needed.

---

### L — Liskov Substitution Principle (LSP)

> Subtypes must be substitutable for their base types without altering program correctness.

```ts
// BAD — Square violates LSP when substituted for Rectangle
class Rectangle {
  protected width: number;
  protected height: number;

  constructor(width: number, height: number) {
    this.width = width;
    this.height = height;
  }

  setWidth(w: number): void { this.width = w; }
  setHeight(h: number): void { this.height = h; }
  area(): number { return this.width * this.height; }
}

class Square extends Rectangle {
  setWidth(w: number): void { this.width = w; this.height = w; }  // Surprise!
  setHeight(h: number): void { this.width = h; this.height = h; } // Surprise!
}
```

> ❌ **Why the `Square extends Rectangle` violates LSP:**
> - **Breaks caller assumptions:** A function that receives a `Rectangle` and calls `setWidth(5)` then `setHeight(10)` expects `area() === 50`. But if you pass a `Square`, area is `100` (because `setWidth` and `setHeight` both set both dimensions). The function gets silently wrong results with no error.
> - **"Surprise" behavior is the worst kind of bug:** The override doesn't throw an error — it just behaves differently in a non-obvious way. Bugs like this are extremely hard to track down in production.
> - **The inheritance hierarchy is a lie:** A square mathematically "is a" rectangle, but programmatically this inheritance violates the behavioral contract. Not all mathematical "is-a" relationships translate to valid inheritance.
> - **Cannot use polymorphically:** If you have `Rectangle[]` and pass a `Square` into it, every width/height operation becomes a landmine.

```ts
// GOOD — Use a common Shape interface instead
abstract class Shape {
  abstract area(): number;
}

class RectangleGood extends Shape {
  private w: number;
  private h: number;

  constructor(w: number, h: number) {
    super();
    this.w = w;
    this.h = h;
  }

  area(): number { return this.w * this.h; }
}

class SquareGood extends Shape {
  private side: number;

  constructor(side: number) {
    super();
    this.side = side;
  }

  area(): number { return this.side ** 2; }
}
```

> ✅ **Why the `Shape` abstraction properly satisfies LSP:**
> - **No shared mutable contract:** `Shape` only requires `area()`. Neither `RectangleGood` nor `SquareGood` promises anything about how width/height work. They can implement their geometry however makes sense for their geometry.
> - **Fully substitutable:** Any function that accepts a `Shape` and calls `area()` will get correct results whether it receives a `RectangleGood(4, 10)` or `SquareGood(5)`. No surprises, ever.
> - **Each class models its own invariants:** `SquareGood` enforces that all sides are equal (single `side` parameter). `RectangleGood` independently controls width and height. Each is internally consistent and honest about its contract.
> - **Easy to extend:** Want to add `Triangle`? Just extend `Shape` and implement `area()`. No risk of accidentally inheriting broken setter behavior.

---

### I — Interface Segregation Principle (ISP)

> No client should be forced to depend on methods it doesn't use.

```ts
// BAD — Forcing all workers to implement unnecessary methods
class TaskWorker {
  work(): void { /* ... */ }
  eat(): void { /* ... */ }
  sleep(): void { /* ... */ }
}
```

> ❌ **Why forcing all workers into one interface is BAD (ISP violation):**
> - **Robots forced to pretend they eat:** If you create a `RobotWorker` class based on `TaskWorker`, you must implement `eat()` and `sleep()` — methods that are meaningless for a robot. You'd either throw `new Error("Robots don't eat")` (surprising at runtime) or implement empty stubs (silent lies in the code).
> - **Clients coupled to unused methods:** A `ShiftManager` that only cares about `work()` still depends on the entire `TaskWorker` class, meaning a change to `eat()` logic could trigger a recompile and re-test of `ShiftManager` even though it never calls `eat()`.
> - **Interface grows over time:** Someone adds `commute()`, `takeLunch()`, `fileExpenseReport()`. Every class that ever used this interface is now broken until it implements all the new methods.
> - **Testing overhead:** Mocking `TaskWorker` for a test that only needs `work()` still requires you to provide implementations for `eat()` and `sleep()`.

```ts
// GOOD — Separate concerns using interfaces
interface Workable {
  work(): void;
}

interface Eatable {
  eat(): void;
}

interface Sleepable {
  sleep(): void;
}

class HumanWorker implements Workable, Eatable, Sleepable {
  work(): void { console.log("Working..."); }
  eat(): void { console.log("Eating..."); }
  sleep(): void { console.log("Sleeping..."); }
}

class RobotWorker implements Workable {
  work(): void { console.log("Working..."); }
  // Robots don't eat or sleep
}
```

> ✅ **Why segregated interfaces are GOOD:**
> - **`RobotWorker` is honest:** It only promises what it can deliver — `work()`. No phantom methods, no `throw new Error("Not applicable")` stubs that surprise callers.
> - **Clients depend only on what they need:** A `FactoryFloor` class that orchestrates workers only needs `Workable`. It imports one tiny interface and is isolated from any changes to eating or sleeping behavior.
> - **Interfaces can evolve independently:** Need to add `Rechargeable` for robots? Add a new interface. This doesn't force `HumanWorker` to change at all.
> - **Composition is natural:** `HumanWorker` opts into all three behaviors via `implements Workable, Eatable, Sleepable`. This is explicit and self-documenting — you can see exactly what this class promises at a glance.

---

### D — Dependency Inversion Principle (DIP)

> High-level modules should not depend on low-level modules. Both should depend on abstractions.

```ts
// BAD — High-level module depends directly on low-level
class MySQLDatabase {
  save(data: any): void { /* MySQL-specific logic */ }
}

class UserRepositoryBad {
  private db: MySQLDatabase;

  constructor() {
    this.db = new MySQLDatabase(); // tightly coupled
  }
}
```

> ❌ **Why the BAD `UserRepositoryBad` is a dependency nightmare:**
> - **Hidden coupling:** The class name says "UserRepository" but it secretly hard-wires MySQL inside. You can't tell it depends on MySQL just from the constructor signature — you have to read the implementation.
> - **Impossible to unit test:** Testing `saveUser()` requires a running MySQL server. In a CI pipeline, this means database setup, seed data, teardown. Your fast unit tests become slow integration tests.
> - **Can never be swapped:** If the business decides to migrate to PostgreSQL, MongoDB, or a cloud database, you must rewrite `UserRepositoryBad` itself. There's no seam to cut.
> - **`new` is a trap:** Every time you `new` a concrete class inside another class, you're baking in a permanent marriage. These two will never be separated.
> - **Parallel development blocked:** The database team can't work on MySQL optimization while the repository team writes business logic — they're locked together.

```ts
// GOOD — Depend on abstraction (inject dependency)
interface IDatabase {
  save(data: any): void;
}

class UserRepository {
  constructor(private db: IDatabase) { }

  saveUser(user: any): void {
    this.db.save(user);
  }
}

// Swap implementations freely
const repo1 = new UserRepository(new MySQLDatabase());
const repo2 = new UserRepository(new MongoDatabase());
```

> ✅ **Why the GOOD version with dependency injection is powerful:**
> - **The constructor is a contract:** `constructor(private db: IDatabase)` tells you everything — this class needs something that can `save()`. Clear, honest, self-documenting.
> - **Testable in milliseconds:** Pass a `MockDatabase` that stores to an in-memory array. No MySQL, no docker containers, no test fixtures. Your test suite stays fast forever.
> - **Swappable at zero cost:** `new UserRepository(new MySQLDatabase())` in production, `new UserRepository(new MongoDatabase())` for a migration spike, `new UserRepository(new MockDatabase())` in tests. One change at the call site.
> - **Decoupled development:** The database team can work on `MySQLDatabase` implementation while the business logic team works on `UserRepository` — they only share the `IDatabase` interface as a contract.
> - **Inversion of control:** `UserRepository` no longer controls which database it uses — the caller decides. The high-level module is in charge, the low-level detail is plugged in.

---

## UML Class Diagrams — Quick Reference

In interviews, you'll often sketch class diagrams on a whiteboard. Here's the notation:

```
┌──────────────────────┐
│      ClassName        │  ← Class name (bold)
├──────────────────────┤
│ - privateField        │  ← Attributes
│ + publicField         │     - private, + public, # protected
├──────────────────────┤
│ + publicMethod()      │  ← Methods
│ - privateMethod()     │
└──────────────────────┘
```

### Relationship Arrows

| Relationship    | Arrow       | Meaning                            | Example                        |
|-----------------|-------------|-------------------------------------|--------------------------------|
| Inheritance     | `──▷`       | "is-a"                             | Dog ──▷ Animal                 |
| Implementation  | `--▷`       | implements interface                | Circle --▷ Shape               |
| Association     | `──>`       | "uses" / "knows about"             | Teacher ──> Student            |
| Aggregation     | `◇──>`      | "has-a" (weak, can exist alone)    | Department ◇──> Professor      |
| Composition     | `◆──>`      | "has-a" (strong, lifecycle bound)  | House ◆──> Room                |
| Dependency      | `-->`       | temporary usage                    | Client --> Service             |

---

## Relationships Between Objects

### Association vs Aggregation vs Composition

```ts
// ASSOCIATION — Teacher knows about Students (loose coupling)
class Teacher {
  private name: string;

  constructor(name: string) {
    this.name = name;
  }

  teach(student: Student): void {
    console.log(`${this.name} teaches ${student.getName()}`);
  }
}

interface Student {
  getName(): string;
}

// AGGREGATION — Department has Professors (professors exist independently)
class Professor {
  private name: string;

  constructor(name: string) {
    this.name = name;
  }
}

class Department {
  private name: string;
  private professors: Professor[];

  constructor(name: string) {
    this.name = name;
    this.professors = [];
  }

  addProfessor(professor: Professor): void {
    this.professors.push(professor);
  }
  // If department is deleted, professors still exist
}

// COMPOSITION — House has Rooms (rooms don't exist without the house)
class Room {
  constructor(private name: string) { }
}

class House {
  private address: string;
  private rooms: Room[];

  constructor(address: string) {
    this.address = address;
    this.rooms = [
      new Room("Kitchen"),
      new Room("Bedroom"),
      new Room("Bathroom"),
    ];
    // Rooms are created WITH the house and destroyed WITH it
  }
}
```

---

## Interview Approach Framework (OODAF)

Use this **5-step framework** for every OOD interview question:

### Step 1: Clarify Requirements (2-3 min)
- Ask about scope, scale, and core use cases
- Identify actors (who uses the system?)
- Ask about edge cases the interviewer cares about
- Write down the top 3-5 requirements

### Step 2: Identify Core Objects (2-3 min)
- List nouns from requirements → these become classes
- List verbs → these become methods
- Group related behaviors together

### Step 3: Define Relationships (3-5 min)
- Map out inheritance hierarchies
- Identify composition/aggregation
- Draw a rough UML diagram
- Think about "is-a" vs "has-a"

### Step 4: Design the Class Interfaces (5-10 min)
- Define public methods and key properties
- Apply SOLID principles
- Use design patterns where appropriate
- Write skeleton code

### Step 5: Walk Through Use Cases (3-5 min)
- Trace through the main flow with your design
- Identify issues and refine
- Discuss tradeoffs and extensibility
- Mention what you'd improve with more time

> **Pro tip:** Interviewers evaluate your *thought process* more than the final design. Talk through your decisions out loud.

---

## Composition vs Inheritance — Deep Dive

This is the **#1 concept interviewers test**. You MUST be able to explain when to use each and why composition is generally preferred.

### The Rule of Thumb

| Criteria | Inheritance | Composition |
|----------|-------------|-------------|
| Relationship | "is-a" | "has-a" / "uses-a" |
| Coupling | Tight (changes to parent affect children) | Loose (components are independent) |
| Flexibility | Static (set at compile time) | Dynamic (swap at runtime) |
| Reuse | Via class hierarchy | Via pluggable components |
| Testing | Hard to test in isolation | Easy to mock/stub parts |
| Depth | Avoid > 2 levels | No depth limit concerns |

### Composition Example — Building Characters

```ts
// INHERITANCE APPROACH (rigid, hard to extend)
class Character { }
class Warrior extends Character { }
class Mage extends Character { }
// class WarriorMage extends ??? { } // Can't extend both! TS has no multiple inheritance

// COMPOSITION APPROACH (flexible, combinable)
abstract class AttackBehavior {
  abstract execute(): string;
}

class SwordAttack extends AttackBehavior {
  execute(): string { return "Swings sword for 15 damage"; }
}

class FireballAttack extends AttackBehavior {
  execute(): string { return "Casts fireball for 25 damage"; }
}

interface Ability {
  execute(): string;
}

class HealAbility implements Ability {
  execute(): string { return "Heals for 20 HP"; }
}

class CharacterComposed {
  private name: string;
  private attackBehavior: AttackBehavior;
  private abilities: Ability[];

  constructor(name: string, attackBehavior: AttackBehavior, abilities: Ability[] = []) {
    this.name = name;
    this.attackBehavior = attackBehavior;
    this.abilities = abilities;
  }

  attack(): string {
    return `${this.name}: ${this.attackBehavior.execute()}`;
  }

  setAttackBehavior(behavior: AttackBehavior): void {
    this.attackBehavior = behavior; // swap at runtime!
  }

  useAbility(index: number): string | undefined {
    return this.abilities[index]?.execute();
  }
}

// Mix and match freely
const warrior = new CharacterComposed("Conan", new SwordAttack());
const mage = new CharacterComposed("Gandalf", new FireballAttack(), [new HealAbility()]);

// A warrior-mage? Just compose!
const hybrid = new CharacterComposed("Elara", new SwordAttack(), [new HealAbility()]);
hybrid.setAttackBehavior(new FireballAttack()); // switch weapons at runtime
```

### When Inheritance IS the Right Choice

Use inheritance when ALL of these are true:
1. There's a genuine "is-a" relationship
2. The hierarchy is shallow (1-2 levels max)
3. The base class is stable and unlikely to change
4. You need to share both state AND behavior
5. Subclasses don't violate LSP

---

## Coupling and Cohesion — With Examples

### Tight Coupling (BAD)

```ts
// BAD — OrderProcessor knows about internal structure of EVERYTHING
class OrderProcessorBad {
  processOrder(order: any): void {
    // Knows about database internals
    const db = new MySQLDatabase("localhost", 3306, "root", "password");
    db.connect();

    // Knows about email implementation
    const smtp = new SMTPClient("smtp.gmail.com", 587);
    smtp.login("user", "pass");
    smtp.send(order.userEmail, "Order confirmed");

    // Knows about inventory internals
    const inventory = new WarehouseInventory();
    inventory.rows[order.productId].count -= order.quantity;
  }
}
```

> ❌ **Why this tightly coupled `OrderProcessorBad` is a maintenance catastrophe:**
> - **5+ reasons to change in one method:** Database host changes? Edit `OrderProcessorBad`. SMTP port changes? Edit `OrderProcessorBad`. Email address format changes? Edit `OrderProcessorBad`. Inventory data structure changes? Edit `OrderProcessorBad`. This one method touches every layer of your system.
> - **Untestable without infrastructure:** To write a single test for `processOrder()`, you need a running MySQL instance, a live SMTP server, and a populated warehouse system. This is an integration test masquerading as a unit — slow, fragile, and expensive.
> - **Direct internal access is fragile:** `inventory.rows[order.productId].count -= order.quantity` — this reaches into the internal data structure of `WarehouseInventory`. If `rows` is renamed to `shelves`, or the count property changes, this line silently breaks.
> - **Deployment risk:** Changing the email template requires deploying code that also touches MySQL and inventory logic. A typo in email code can take down order processing.
> - **Zero reusability:** This email-sending logic is stuck forever inside `OrderProcessorBad`. You can't reuse it for sending shipping notifications without copy-pasting.

### Loose Coupling (GOOD)

```ts
// GOOD — OrderProcessor depends on abstractions, not implementations
interface OrderRepository {
  save(order: any): void;
}

interface Notifier {
  send(email: string, message: string): void;
}

interface InventorySystem {
  reduce(productId: number, quantity: number): void;
}

class OrderProcessorGood {
  constructor(
    private orderRepo: OrderRepository,
    private notifier: Notifier,
    private inventory: InventorySystem
  ) { }

  processOrder(order: any): void {
    this.orderRepo.save(order);
    this.inventory.reduce(order.productId, order.quantity);
    this.notifier.send(order.userEmail, "Order confirmed");
  }
}
```

> ✅ **Why this loosely coupled `OrderProcessorGood` is production-grade:**
> - **No infrastructure needed for tests:** Inject `MockOrderRepository`, `MockNotifier`, and `MockInventory`. Test the entire `processOrder()` business logic in pure memory, in milliseconds, with zero network calls.
> - **Each dependency is swappable:** Switch from SMTP to SendGrid? Create `SendGridNotifier implements Notifier`. Zero changes to `OrderProcessorGood`. Zero risk to order or inventory logic.
> - **Constructor is a dependency manifest:** Just reading `constructor(private orderRepo: OrderRepository, private notifier: Notifier, private inventory: InventorySystem)` tells you exactly what this class needs. No hidden surprises.
> - **Single reason to change:** `OrderProcessorGood` only changes if the *order processing business logic* changes. Email technology, database technology, inventory system — all irrelevant to this class.
> - **Reusable components:** `Notifier` can be reused for shipping notifications, reservation alerts, and password resets — it's not trapped inside one class.

### Low Cohesion (BAD)

```ts
// BAD — This class does completely unrelated things
class Utility {
  formatDate(date: Date): string { /* ... */ }
  calculateTax(amount: number): number { /* ... */ }
  sendEmail(to: string, body: string): void { /* ... */ }
  resizeImage(img: any, w: number, h: number): void { /* ... */ }
  validatePassword(pwd: string): boolean { /* ... */ }
}
```

> ❌ **Why the `Utility` class with everything in it is a problem:**
> - **No conceptual unity:** What does `formatDate` have to do with `resizeImage`? Nothing. The class has no single answer to "what is this for?" This is a dumping ground, not a class.
> - **Unpredictable change triggers:** A frontend team fixing an image resize bug and a backend team fixing tax rounding will both be editing the same `Utility` file simultaneously — merge conflicts guaranteed.
> - **Every change is high-risk:** Modifying `validatePassword()` means you're in the same file as `resizeImage()`. A mis-placed brace or wrong import can silently break image processing.
> - **Impossible to scope knowledge:** New developers can't know what this class does without reading every method. "Where do I add my date helper?" — "Utility, I guess?" — the class grows forever.
> - **Can't be reused in isolation:** If another project needs just the email sending code, they have to import the entire `Utility` class, dragging in date formatting, image resizing, and tax logic as baggage.

### High Cohesion (GOOD)

```ts
// GOOD — Each class focuses on one domain
class DateFormatter {
  format(date: Date, pattern: string): string { /* ... */ }
  parse(str: string, pattern: string): Date { /* ... */ }
  diff(date1: Date, date2: Date): number { /* ... */ }
}

class TaxCalculator {
  calculate(amount: number, region: string): number { /* ... */ }
  getRate(region: string): number { /* ... */ }
}
```

> ✅ **Why focused, high-cohesion classes are GOOD:**
> - **Instantly understandable:** `DateFormatter` — you know exactly what it does without reading a single method. New developers can find all date logic in one place and understand it quickly.
> - **Safe to change:** Modifying `TaxCalculator.getRate()` has zero chance of affecting `DateFormatter`. The blast radius of any change is confined to a single, well-understood domain.
> - **Easy to test:** `DateFormatter` tests only need date inputs and string outputs. `TaxCalculator` tests only need amounts and regions. Each test file is small, focused, and fast.
> - **Reusable across the codebase:** Any module that needs date formatting imports `DateFormatter`. Any module that needs tax logic imports `TaxCalculator`. No pulling in irrelevant code.
> - **Clear ownership:** The tax team owns `TaxCalculator`. The UI team owns `DateFormatter`. No cross-team dependencies, no constant coordination needed.

---

## Common Code Smells to Mention in Interviews

| Code Smell | What It Means | Fix |
|------------|---------------|-----|
| **God Class** | One class does too much | Split by responsibility (SRP) |
| **Long Parameter List** | Method takes 5+ parameters | Use parameter objects or Builder |
| **Feature Envy** | A method uses another class's data more than its own | Move method to the other class |
| **Shotgun Surgery** | One change requires editing many classes | Consolidate related logic |
| **Primitive Obsession** | Using strings/numbers instead of domain objects | Create value objects (Email, Money, etc.) |
| **Refused Bequest** | Subclass ignores most parent methods | Use composition instead |
| **Inappropriate Intimacy** | Two classes know too much about each other's internals | Introduce interfaces / mediators |

**Primitive Obsession fix example:**

```ts
// BAD — raw strings everywhere
function createUser(name: string, email: string, phone: string, address: string): void {
  if (!email.includes("@")) throw new Error("Invalid email");
  if (phone.length !== 10) throw new Error("Invalid phone");
  // validation scattered everywhere email is used...
}
```

> ❌ **Why raw strings for domain concepts are a maintenance trap:**
> - **Validation is scattered everywhere:** Email validation exists in `createUser()`, `updateUser()`, `sendEmail()`, `registerMember()`, and 6 other places. When the regex needs to change, you hunt for every occurrence and hope you find them all.
> - **Type system is blind:** Nothing stops `createUser(name, phone, email)` — the arguments are silently swapped. The compiler sees `(string, string, string)` — all three are identical from a type perspective. Bugs like this survive to production.
> - **No domain behavior:** An email address isn't just a string — it has a domain, a local part, normalization rules. But a raw string has no methods beyond string manipulation.
> - **Duplicate logic breeds inconsistency:** Two developers write slightly different email validation: one checks for `@`, another checks `@` and `.com`. Which is correct? Your data becomes inconsistent.

```ts
// GOOD — value objects encapsulate validation
class Email {
  private value: string;

  constructor(value: string) {
    if (!value.includes("@") || !value.includes(".")) {
      throw new Error(`Invalid email: ${value}`);
    }
    this.value = value.toLowerCase();
  }

  toString(): string { return this.value; }

  get domain(): string {
    return this.value.split("@")[1];
  }
}

class Phone {
  private value: string;

  constructor(value: string) {
    const cleaned = value.replace(/\D/g, "");
    if (cleaned.length < 10 || cleaned.length > 15) {
      throw new Error(`Invalid phone: ${value}`);
    }
    this.value = cleaned;
  }

  toString(): string { return this.value; }
}

class User {
  constructor(
    private name: string,
    private email: Email,
    private phone: Phone
  ) { }
}
```

> ✅ **Why value objects like `Email` and `Phone` are the right approach:**
> - **Validation is in exactly one place:** Change email validation rules? Edit `Email` constructor — done. Every part of the codebase that uses `Email` automatically gets the fix.
> - **Type safety catches bugs at compile time:** `createUser(name, new Phone("..."), new Email("..."))` — if you accidentally swap phone and email, TypeScript flags it immediately. `Phone` and `Email` are distinct types, not interchangeable strings.
> - **Domain behavior lives with the data:** `email.domain` returns the domain part. `phone.toString()` returns the normalized, cleaned number. The object knows about itself; callers don't need to know how to extract these things.
> - **Self-validating objects:** An `Email` object is guaranteed to be valid — by construction. There's no such thing as an invalid `Email` instance because the constructor throws before one can be created.
> - **Immutability is natural:** Value objects don't change. Once you create `new Email("omar@test.com")`, it stays valid for its entire lifetime. No defensive copying needed.

---

## Interview Mistake Checklist — What NOT to Do

1. **Jumping straight into code** — Always clarify requirements first. Ask at least 2-3 questions.
2. **Over-engineering** — Don't add patterns just to show off. Only use what the problem demands.
3. **Ignoring edge cases** — Mention them even if you don't implement them (null checks, concurrency, etc.).
4. **Deep inheritance hierarchies** — Never go beyond 2 levels. Interviewers see this as a red flag.
5. **Not using enums** — Using raw strings like `"PENDING"` everywhere instead of typed enums.
6. **God classes** — If your main class has 20+ methods, it needs to be split.
7. **Not discussing tradeoffs** — Every design decision has pros and cons. Mention them.
8. **Skipping access modifiers** — Use `private` fields to show you understand encapsulation.
9. **Not thinking about extensibility** — Always ask yourself: "What if we need to add a new X?"
10. **Forgetting to draw a diagram** — Visual communication matters. Sketch UML even if it's rough.

---

## Key Vocabulary for Interviews

| Term | Definition |
|------|-----------|
| **Coupling** | Degree of dependency between classes. Aim for *loose* coupling. |
| **Cohesion** | How closely related a class's responsibilities are. Aim for *high* cohesion. |
| **Composition over inheritance** | Prefer assembling behavior from parts rather than deep inheritance trees. |
| **Abstract class** | A class that can't be instantiated; serves as a base for subclasses. |
| **Interface** | A contract defining what methods a class must implement (JS uses duck typing). |
| **Delegation** | Passing a task to another object rather than handling it yourself. |
| **Factory** | A method or class responsible for creating objects. |
| **Singleton** | A class restricted to a single instance. |
| **Observer** | A pattern where objects subscribe to events from another object. |
| **Encapsulation** | Bundling data with methods and hiding internals behind a public API. |
| **Polymorphism** | Same interface, different behavior depending on the concrete type. |
| **Dependency Injection** | Passing dependencies to a class rather than creating them internally. |
| **Inversion of Control** | Framework/container manages object creation and wiring, not the class itself. |
| **Value Object** | An object defined by its value (like Money, Email) rather than identity. |
| **Entity** | An object defined by its unique identity (like User, Order) across time. |
| **DTO (Data Transfer Object)** | A simple object used to transfer data between layers without behavior. |
| **Immutability** | An object whose state cannot change after creation. Simplifies reasoning and threading. |
| **Idempotent** | An operation that produces the same result no matter how many times you call it. |
| **Lazy initialization** | Delaying object creation until it's actually needed. |
| **Mixin** | A class or object that provides methods to other classes without being a parent. |

---

## Bonus: Common "Explain the Difference" Questions

**Q: Class vs Object?**
- A class is a blueprint (template). An object is a specific instance of that blueprint.
- `class Car { }` is a class. `new Car()` is an object.

**Q: Abstract class vs Interface?**
- Abstract class can have both implemented methods and abstract methods. Can hold state.
- Interface is a pure contract — only method signatures, no implementation.
- TypeScript supports both natively. In interviews, mention the concept.

**Q: Method overloading vs overriding?**
- Overloading: same method name, different parameters (compile-time polymorphism). TypeScript supports it.
- Overriding: subclass replaces parent's method (runtime polymorphism). TypeScript fully supports this.

**Q: Shallow copy vs Deep copy?**

```ts
const original = { name: "Omar", address: { city: "NYC" } };

// Shallow copy — nested objects are SHARED
const shallow = { ...original };
shallow.address.city = "LA";
console.log(original.address.city); // "LA" — MUTATED the original!

// Deep copy — completely independent
const deep = structuredClone(original);
deep.address.city = "Chicago";
console.log(original.address.city); // "NYC" — original untouched
```

**Q: Mutable vs Immutable?**

```ts
// Mutable — state changes in place
class MutablePoint {
  public x: number;
  public y: number;

  constructor(x: number, y: number) {
    this.x = x;
    this.y = y;
  }

  move(dx: number, dy: number): void {
    this.x += dx;
    this.y += dy; // modifies itself
  }
}

// Immutable — every "change" creates a new object
class ImmutablePoint {
  private x: number;
  private y: number;

  constructor(x: number, y: number) {
    this.x = x;
    this.y = y;
  }

  get xValue(): number { return this.x; }
  get yValue(): number { return this.y; }

  move(dx: number, dy: number): ImmutablePoint {
    return new ImmutablePoint(this.x + dx, this.y + dy);
  }
}

const p1 = new ImmutablePoint(0, 0);
const p2 = p1.move(5, 3); // p1 is unchanged, p2 is a new point
```
