# Design Patterns Cheat Sheet for OOD Interviews (TypeScript)

These are the patterns most commonly expected in OOD interviews. For each: what it does, when to use it, and a concise TS example.

---

## Creational Patterns

### 1. Singleton

Ensures a class has only one instance and provides global access to it.

**Use when:** Database connections, configuration managers, logging services.

```ts
class Logger {
  private static instance: Logger | null = null;
  private logs: string[] = [];

  private constructor() {}

  public log(message: string): void {
    const entry = `[${new Date().toISOString()}] ${message}`;
    this.logs.push(entry);
    console.log(entry);
  }

  public static getInstance(): Logger {
    if (!Logger.instance) {
      Logger.instance = new Logger();
    }
    return Logger.instance;
  }
}

// Always the same instance
const a = Logger.getInstance();
const b = Logger.getInstance();
console.log(a === b); // true
```

**When NOT to use:** When you need multiple configurations (e.g., two database connections to different databases). Singletons can make testing harder because they carry global state.

**Real-world examples:** Database connection pool, application config, thread pool, print spooler.

**Interview pitfall:** Many consider Singleton an anti-pattern because it introduces hidden global state and makes unit testing difficult. Be ready to discuss this tradeoff.

> ❌ **Why Singleton is problematic in tests:**
> ```ts
> // BAD — Test A logs something, Test B sees it. Tests are not independent!
> class Test {
>   run() {
>     const logger = Logger.getInstance(); // same logger across ALL tests
>     logger.log("test message");
>     // another test already logged things — state is shared!
>   }
> }
> ```
> - **Hidden global state:** Any code that calls `Logger.getInstance()` silently shares state with every other caller. If a test adds log entries, the next test sees them — tests are no longer independent.
> - **Impossible to swap:** In tests, you might want a `SilentLogger` that doesn't pollute output. With Singleton, you can't inject a different implementation — every caller is hard-wired to `Logger.getInstance()`.
> - **Parallel test failures:** If tests run in parallel, multiple threads modifying the same singleton's state creates race conditions that are nearly impossible to debug.

> ✅ **Better approach — Dependency Injection instead of `getInstance()`:**
> ```ts
> // GOOD — Pass the logger as a dependency
> class OrderService {
>   constructor(private logger: Logger) {}
>   processOrder() { this.logger.log("Processing..."); }
> }
>
> // In production: new OrderService(Logger.getInstance())
> // In tests: new OrderService(new MockLogger())  ← easily swappable!
> ```
> The single instance still exists, but it's *passed in* rather than *grabbed globally*. Classes become testable, swappable, and honest about their dependencies.

---

### 2. Factory Method

Defines an interface for creating objects but lets subclasses decide which class to instantiate.

**Use when:** You don't know ahead of time what type of object to create (e.g., parsing different file types).

```ts
abstract class AppNotification {
  abstract send(message: string): string;
}

class EmailNotification extends AppNotification {
  send(message: string): string {
    return `Email: ${message}`;
  }
}

class SMSNotification extends AppNotification {
  send(message: string): string {
    return `SMS: ${message}`;
  }
}

class PushNotification extends AppNotification {
  send(message: string): string {
    return `Push: ${message}`;
  }
}

class NotificationFactory {
  static create(type: string): AppNotification {
    const map: Record<string, new () => AppNotification> = {
      email: EmailNotification,
      sms: SMSNotification,
      push: PushNotification,
    };
    const NotifClass = map[type];
    if (!NotifClass) throw new Error(`Unknown type: ${type}`);
    return new NotifClass();
  }
}

const notif = NotificationFactory.create("email");
notif.send("Hello!"); // "Email: Hello!"
```

**When NOT to use:** When you only have 1-2 types that are unlikely to change. Adding a factory for a single class is over-engineering.

**Real-world examples:** UI component libraries (creating buttons for iOS vs Android), document parsers (PDF, Word, CSV), database driver selection.

**Abstract Factory variant — families of related objects:**

```ts
// Abstract Factory — creates FAMILIES of related objects
abstract class UIFactory {
  abstract createButton(): Button;
  abstract createInput(): Input;
  abstract createModal(): Modal;
}

interface Button {
  render(): string;
}

interface Input {
  render(): string;
}

interface Modal {
  render(): string;
}

class MaterialButton implements Button {
  render(): string {
    return "Material Button";
  }
}

class MaterialInput implements Input {
  render(): string {
    return "Material Input";
  }
}

class MaterialModal implements Modal {
  render(): string {
    return "Material Modal";
  }
}

class MaterialUIFactory extends UIFactory {
  createButton(): Button {
    return new MaterialButton();
  }
  createInput(): Input {
    return new MaterialInput();
  }
  createModal(): Modal {
    return new MaterialModal();
  }
}

class BootstrapButton implements Button {
  render(): string {
    return "Bootstrap Button";
  }
}

class BootstrapInput implements Input {
  render(): string {
    return "Bootstrap Input";
  }
}

class BootstrapModal implements Modal {
  render(): string {
    return "Bootstrap Modal";
  }
}

class BootstrapFactory extends UIFactory {
  createButton(): Button {
    return new BootstrapButton();
  }
  createInput(): Input {
    return new BootstrapInput();
  }
  createModal(): Modal {
    return new BootstrapModal();
  }
}

// Usage — entire app uses consistent UI family
function buildForm(factory: UIFactory): { button: Button; input: Input } {
  const button = factory.createButton();
  const input = factory.createInput();
  return { button, input };
}

buildForm(new MaterialUIFactory());  // all Material components
buildForm(new BootstrapFactory());   // all Bootstrap components
```

---

### 3. Builder

Constructs complex objects step by step, separating construction from representation.

**Use when:** Objects with many optional parameters (query builders, config objects, meal builders).

```ts
class QueryBuilder {
  private table: string = "";
  private conditions: string[] = [];
  private orderBy: string = "";
  private limit: number | null = null;

  from(table: string): QueryBuilder {
    this.table = table;
    return this;
  }

  where(condition: string): QueryBuilder {
    this.conditions.push(condition);
    return this;
  }

  order(field: string): QueryBuilder {
    this.orderBy = field;
    return this;
  }

  take(n: number): QueryBuilder {
    this.limit = n;
    return this;
  }

  build(): string {
    let query = `SELECT * FROM ${this.table}`;
    if (this.conditions.length) {
      query += ` WHERE ${this.conditions.join(" AND ")}`;
    }
    if (this.orderBy) query += ` ORDER BY ${this.orderBy}`;
    if (this.limit) query += ` LIMIT ${this.limit}`;
    return query;
  }
}

const query = new QueryBuilder()
  .from("users")
  .where("age > 18")
  .where("active = true")
  .order("name")
  .take(10)
  .build();

// "SELECT * FROM users WHERE age > 18 AND active = true ORDER BY name LIMIT 10"
```

**When NOT to use:** For simple objects with 1-3 parameters. Use a regular constructor instead.

**Real-world examples:** HTTP request builders, query builders, configuration objects, complex meal/order customizers.

**Builder with validation:**

```ts
interface UserData {
  name?: string;
  email?: string;
  age?: number;
  role?: string;
}

class UserBuilder {
  private data: UserData = {};

  setName(name: string): UserBuilder {
    if (!name || name.trim().length === 0) throw new Error("Name required");
    this.data.name = name.trim();
    return this;
  }

  setEmail(email: string): UserBuilder {
    if (!email.includes("@")) throw new Error("Invalid email");
    this.data.email = email.toLowerCase();
    return this;
  }

  setAge(age: number): UserBuilder {
    if (age < 0 || age > 150) throw new Error("Invalid age");
    this.data.age = age;
    return this;
  }

  setRole(role: string): UserBuilder {
    this.data.role = role;
    return this;
  }

  build(): UserData {
    if (!this.data.name || !this.data.email) {
      throw new Error("Name and email are required");
    }
    return { ...this.data }; // return immutable copy
  }
}

const user = new UserBuilder()
  .setName("Omar")
  .setEmail("omar@test.com")
  .setAge(28)
  .setRole("admin")
  .build();
```

---

## Structural Patterns

### 4. Adapter

Converts the interface of a class into another interface that clients expect.

**Use when:** Integrating third-party libraries, legacy code, or incompatible interfaces.

```ts
// Old payment system (legacy)
class OldPaymentGateway {
  makePayment(amount: number, currency: string): { status: string; charged: string } {
    return { status: "ok", charged: `${currency}${amount}` };
  }
}

// New interface your app expects
abstract class PaymentProcessor {
  abstract processPayment(paymentDetails: PaymentDetails): PaymentResult;
}

interface PaymentDetails {
  amount: number;
  currency: string;
}

interface PaymentResult {
  success: boolean;
  amount: string;
}

// Adapter bridges old → new
class PaymentAdapter extends PaymentProcessor {
  private gateway: OldPaymentGateway;

  constructor() {
    super();
    this.gateway = new OldPaymentGateway();
  }

  processPayment({ amount, currency }: PaymentDetails): PaymentResult {
    const result = this.gateway.makePayment(amount, currency);
    return { success: result.status === "ok", amount: result.charged };
  }
}

const processor = new PaymentAdapter();
processor.processPayment({ amount: 100, currency: "$" });
```

**When NOT to use:** When you can modify the original class directly. Adapters add indirection — only use when the source is out of your control.

**Real-world examples:** Database drivers, API wrappers for third-party services, converting XML APIs to JSON, wrapping legacy REST APIs for GraphQL.

---

### 5. Decorator

Dynamically adds behavior to objects without modifying their structure.

**Use when:** Adding features like logging, caching, validation, or compression.

```ts
abstract class DataSource {
  abstract read(): string;
  abstract write(data: string): void;
}

class FileDataSource extends DataSource {
  private filename: string;
  private data: string = "";

  constructor(filename: string) {
    super();
    this.filename = filename;
  }

  read(): string {
    return this.data;
  }

  write(data: string): void {
    this.data = data;
  }
}

// Decorator base
abstract class DataSourceDecorator extends DataSource {
  protected wrappee: DataSource;

  constructor(wrappee: DataSource) {
    super();
    this.wrappee = wrappee;
  }

  read(): string {
    return this.wrappee.read();
  }

  write(data: string): void {
    this.wrappee.write(data);
  }
}

// Concrete decorators
class EncryptionDecorator extends DataSourceDecorator {
  write(data: string): void {
    const encrypted = `[ENCRYPTED:${data}]`;
    super.write(encrypted);
  }

  read(): string {
    const data = super.read();
    return data.replace("[ENCRYPTED:", "").replace("]", "");
  }
}

class CompressionDecorator extends DataSourceDecorator {
  write(data: string): void {
    const compressed = `[COMPRESSED:${data}]`;
    super.write(compressed);
  }

  read(): string {
    const data = super.read();
    return data.replace("[COMPRESSED:", "").replace("]", "");
  }
}

// Stack decorators
let source: DataSource = new FileDataSource("data.txt");
source = new EncryptionDecorator(source);
source = new CompressionDecorator(source);
source.write("Hello World");
```

**When NOT to use:** When you only need one or two fixed behaviors — just put them in the class. Decorators shine when you need many optional, combinable features.

**Real-world examples:** Java I/O streams (BufferedReader wrapping InputStreamReader wrapping FileInputStream), Express.js middleware, HTTP request/response interceptors, logging/caching wrappers.

**Decorator vs Inheritance:**

| Decorator | Inheritance |
|-----------|-------------|
| Add behavior at runtime | Add behavior at compile time |
| Can combine freely | Fixed hierarchy |
| More flexible | Simpler when few variants |
| Can have many layers | Deep trees are problematic |

---

### 6. Facade

Provides a simplified interface to a complex subsystem.

**Use when:** Simplifying library APIs, orchestrating multi-step processes, hiding complexity.

```ts
class Inventory {
  check(productId: string): boolean {
    return true;
  }
}

class Payment {
  charge(userId: string, amount: number): { success: boolean } {
    return { success: true };
  }
}

class Shipping {
  createLabel(address: string): string {
    return "LABEL-12345";
  }
}

class Email {
  sendConfirmation(email: string): void {
    /* ... */
  }
}

interface OrderResult {
  success: boolean;
  trackingLabel: string;
}

// Facade — one simple method for the entire checkout
class CheckoutFacade {
  private inventory: Inventory;
  private payment: Payment;
  private shipping: Shipping;
  private email: Email;

  constructor() {
    this.inventory = new Inventory();
    this.payment = new Payment();
    this.shipping = new Shipping();
    this.email = new Email();
  }

  placeOrder(
    userId: string,
    productId: string,
    amount: number,
    address: string,
    emailAddress: string
  ): OrderResult {
    if (!this.inventory.check(productId)) throw new Error("Out of stock");
    const paymentResult = this.payment.charge(userId, amount);
    if (!paymentResult.success) throw new Error("Payment failed");
    const label = this.shipping.createLabel(address);
    this.email.sendConfirmation(emailAddress);
    return { success: true, trackingLabel: label };
  }
}
```

---

## Behavioral Patterns

### 7. Strategy

Defines a family of interchangeable algorithms and makes them selectable at runtime.

**Use when:** Multiple ways to do the same thing — sorting, pricing, validation, routing.

```ts
interface ShippingStrategy {
  calculate(weight: number): number;
}

class GroundShipping implements ShippingStrategy {
  calculate(weight: number): number {
    return weight * 1.5;
  }
}

class AirShipping implements ShippingStrategy {
  calculate(weight: number): number {
    return weight * 4.0;
  }
}

class FreeShipping implements ShippingStrategy {
  calculate(weight: number): number {
    return 0;
  }
}

class Order {
  private weight: number;
  private shippingStrategy: ShippingStrategy;

  constructor(weight: number) {
    this.weight = weight;
    this.shippingStrategy = new GroundShipping(); // default
  }

  setShippingStrategy(strategy: ShippingStrategy): void {
    this.shippingStrategy = strategy;
  }

  getShippingCost(): number {
    return this.shippingStrategy.calculate(this.weight);
  }
}

const order = new Order(10);
order.getShippingCost(); // 15 (ground)
order.setShippingStrategy(new AirShipping());
order.getShippingCost(); // 40 (air)
```

> ❌ **Without Strategy — the if-else version that everyone writes first:**
> ```ts
> class OrderBad {
>   private weight: number;
>   private shippingType: string;
>
>   constructor(weight: number, shippingType: string) {
>     this.weight = weight;
>     this.shippingType = shippingType;
>   }
>
>   getShippingCost(): number {
>     if (this.shippingType === "ground") return this.weight * 1.5;
>     else if (this.shippingType === "air") return this.weight * 4.0;
>     else if (this.shippingType === "free") return 0;
>     // Adding overnight? Must edit this class. Risk breaking ground and air.
>     throw new Error("Unknown shipping type");
>   }
> }
> ```
> - **Must modify `Order` for every new shipping method** — adding overnight shipping means editing a class that already works correctly.
> - **Can't change shipping method at runtime** — the type is set at construction. If a customer upgrades to air shipping mid-session, you'd need to create a whole new `Order` object.
> - **Conditional explosion** — 5 shipping methods = 5 branches to maintain, test, and keep in sync.

> ✅ **With Strategy — each algorithm is an independent, swappable object:**
> - **Adding overnight shipping is a new file**, not a modification to `Order`. Deploy it independently, test it independently.
> - **Swap at runtime** — `order.setShippingStrategy(new AirShipping())` changes the algorithm on an existing order instance. No re-creation needed.
> - **Each strategy is unit-testable alone** — test `AirShipping` with `new AirShipping().calculate(10) === 40`. No `Order` needed in the test.

---

### 8. Observer

Defines a one-to-many relationship so that when one object changes state, all its dependents are notified.

**Use when:** Event systems, UI updates, notification services, pub/sub.

```ts
type EventCallback<T> = (data: T) => void;

class EventEmitter<T = any> {
  private listeners: Map<string, EventCallback<T>[]> = new Map();

  on(event: string, callback: EventCallback<T>): void {
    if (!this.listeners.has(event)) {
      this.listeners.set(event, []);
    }
    this.listeners.get(event)!.push(callback);
  }

  off(event: string, callback: EventCallback<T>): void {
    const cbs = this.listeners.get(event) || [];
    this.listeners.set(
      event,
      cbs.filter((cb) => cb !== callback)
    );
  }

  emit(event: string, data: T): void {
    const cbs = this.listeners.get(event) || [];
    cbs.forEach((cb) => cb(data));
  }
}

// Usage
interface StockUpdate {
  productId: string;
  quantity: number;
}

class Store extends EventEmitter<StockUpdate> {
  private inventory: Map<string, number> = new Map();

  updateStock(productId: string, quantity: number): void {
    this.inventory.set(productId, quantity);
    this.emit("stockUpdate", { productId, quantity });
    if (quantity === 0) {
      this.emit("outOfStock", { productId, quantity });
    }
  }
}

const store = new Store();
store.on("outOfStock", ({ productId }) => {
  console.log(`Alert: ${productId} is out of stock!`);
});
store.updateStock("SKU-001", 0);
// "Alert: SKU-001 is out of stock!"
```

> ❌ **Without Observer — hardcoded notification calls everywhere:**
> ```ts
> class StoreBad {
>   updateStock(productId: string, quantity: number): void {
>     this.inventory.set(productId, quantity);
>
>     // Must manually call every interested party — tight coupling
>     if (quantity === 0) {
>       emailService.sendOutOfStockAlert(productId);    // hardcoded
>       slackBot.postChannelMessage("#inventory", ...); // hardcoded
>       displayBoard.flashRed(productId);               // hardcoded
>       restockingSystem.createPurchaseOrder(productId); // hardcoded
>     }
>   }
> }
> ```
> - **`StoreBad` must know about every system that cares about stock changes** — email, Slack, display boards, restocking. Adding analytics tracking means editing `StoreBad`.
> - **You can never deploy new notification types** without modifying core inventory logic. This is an SRP and OCP violation simultaneously.
> - **Testing `updateStock()` requires mocking emailService, slackBot, displayBoard, AND restockingSystem** — 4 unrelated dependencies for one method.

> ✅ **With Observer — `Store` knows nothing about who's listening:**
> - `store.on("outOfStock", handler)` — `Store` just emits events. Any number of systems can subscribe without `Store` ever knowing they exist.
> - **Adding analytics tracking?** Just `store.on("stockUpdate", analyticsHandler)` — zero changes to `Store`.
> - **Testing `updateStock()`?** No mocking needed — just check that the right events are emitted.

---

### 9. State

Allows an object to change its behavior when its internal state changes.

**Use when:** Objects with distinct behavioral states — vending machines, orders, traffic lights, document workflows.

```ts
abstract class OrderState {
  abstract next(order: Order): void;
  abstract cancel(order: Order): void;
  abstract toString(): string;
}

class PendingState extends OrderState {
  next(order: Order): void {
    order.setState(new ConfirmedState());
  }
  cancel(order: Order): void {
    order.setState(new CancelledState());
  }
  toString(): string {
    return "PENDING";
  }
}

class ConfirmedState extends OrderState {
  next(order: Order): void {
    order.setState(new ShippedState());
  }
  cancel(order: Order): void {
    order.setState(new CancelledState());
  }
  toString(): string {
    return "CONFIRMED";
  }
}

class ShippedState extends OrderState {
  next(order: Order): void {
    order.setState(new DeliveredState());
  }
  cancel(): void {
    throw new Error("Cannot cancel a shipped order");
  }
  toString(): string {
    return "SHIPPED";
  }
}

class DeliveredState extends OrderState {
  next(): void {
    throw new Error("Order already delivered");
  }
  cancel(): void {
    throw new Error("Cannot cancel a delivered order");
  }
  toString(): string {
    return "DELIVERED";
  }
}

class CancelledState extends OrderState {
  next(): void {
    throw new Error("Order is cancelled");
  }
  cancel(): void {
    throw new Error("Order is already cancelled");
  }
  toString(): string {
    return "CANCELLED";
  }
}

class Order {
  private state: OrderState;

  constructor() {
    this.state = new PendingState();
  }

  setState(state: OrderState): void {
    this.state = state;
  }

  next(): void {
    this.state.next(this);
  }

  cancel(): void {
    this.state.cancel(this);
  }

  getStatus(): string {
    return this.state.toString();
  }
}

const order = new Order();
order.getStatus(); // "PENDING"
order.next();
order.getStatus(); // "CONFIRMED"
order.next();
order.getStatus(); // "SHIPPED"
order.cancel();    // Error: Cannot cancel a shipped order
```

> ❌ **Without State — the if-else chain that grows forever:**
> ```ts
> class OrderBad {
>   private status: string = "PENDING";
>
>   next(): void {
>     if (this.status === "PENDING") this.status = "CONFIRMED";
>     else if (this.status === "CONFIRMED") this.status = "SHIPPED";
>     else if (this.status === "SHIPPED") this.status = "DELIVERED";
>     else throw new Error("Can't advance");
>   }
>
>   cancel(): void {
>     if (this.status === "DELIVERED" || this.status === "SHIPPED") {
>       throw new Error("Can't cancel");
>     }
>     this.status = "CANCELLED";
>   }
>
>   // What if we add "RETURN_REQUESTED"? Edit BOTH methods above.
>   // What if we add "AWAITING_PAYMENT"? Edit BOTH methods above.
> }
> ```
> - **Every new status requires editing multiple methods** — `next()` AND `cancel()` AND any other transition method. Adding `"RETURN_REQUESTED"` is a surgical operation across the entire class.
> - **The condition logic duplicates knowledge** — `cancel()` and `next()` both need to know which statuses allow which transitions. This knowledge is scattered, not centralized.
> - **Impossible to test states in isolation** — to test "can't cancel a shipped order," you must first advance the order through PENDING and CONFIRMED.

> ✅ **With State pattern — each state encapsulates its own valid transitions:**
> - **Adding `ReturnRequestedState`?** Create one new class. Zero changes to `Order`, `PendingState`, `ShippedState`, or any other state.
> - **Each state knows its own rules** — `ShippedState.cancel()` throws immediately, without checking any other state. The logic is co-located with the state it governs.
> - **Test states independently** — `new ShippedState().cancel(mockOrder)` tests exactly that one transition with zero setup.

---

### 10. Template Method

Defines the skeleton of an algorithm in a base class and lets subclasses override specific steps.

**Use when:** Algorithms with a fixed structure but varying steps — data processing pipelines, game loops, report generators.

```ts
abstract class DataProcessor<T = any> {
  // Template method — fixed skeleton
  process(data: string): T {
    const validated = this.validate(data);
    const cleaned = this.clean(validated);
    const transformed = this.transform(cleaned);
    return this.output(transformed);
  }

  protected validate(data: string): string {
    return data;
  }

  protected clean(data: string): string {
    return data;
  }

  protected abstract transform(data: string): T;

  protected output(data: T): T {
    return data;
  }
}

class CSVProcessor extends DataProcessor<string[][]> {
  protected validate(data: string): string {
    if (!data.includes(",")) throw new Error("Not CSV");
    return data;
  }

  protected transform(data: string): string[][] {
    return data.split("\n").map((row) => row.split(","));
  }
}

interface JSONOutput {
  records: string[][];
  count: number;
}

class JSONProcessor extends DataProcessor<JSONOutput> {
  protected transform(data: string): string[][] {
    return JSON.parse(data);
  }

  protected output(data: string[][]): JSONOutput {
    return { records: data, count: data.length };
  }
}
```

---

## Pattern Selection Guide for Interviews

| If the interviewer asks about... | Consider using... |
|----------------------------------|-------------------|
| Multiple algorithms/strategies | **Strategy** |
| Object creation complexity | **Factory** or **Builder** |
| Adding behavior dynamically | **Decorator** |
| State transitions | **State** |
| Event-driven notifications | **Observer** |
| Simplifying a complex API | **Facade** |
| Fixed algorithm, varying steps | **Template Method** |
| Incompatible interfaces | **Adapter** |
| Global shared resource | **Singleton** |
| Undo/redo functionality | **Command + Memento** |

---

## Bonus Patterns — Less Common but Impressive

### 11. Proxy

Controls access to another object, adding a layer of indirection.

**Use when:** Lazy loading, access control, caching, logging, remote proxies.

```ts
class ExpensiveDatabase {
  private data: { users: string[] };

  constructor() {
    // Simulates slow initialization
    console.log("Connecting to database... (slow!)");
    this.data = { users: ["Omar", "Alice", "Bob"] };
  }

  query(table: string): string[] {
    console.log(`Querying ${table}...`);
    return this.data[table as keyof typeof this.data] || [];
  }
}

interface DatabaseInterface {
  query(table: string): string[];
}

// Lazy Proxy — only creates the real DB when needed
class DatabaseProxy implements DatabaseInterface {
  private db: ExpensiveDatabase | null = null;
  private cache: Map<string, string[]> = new Map();

  private getDb(): ExpensiveDatabase {
    if (!this.db) {
      this.db = new ExpensiveDatabase(); // lazy init
    }
    return this.db;
  }

  query(table: string): string[] {
    // Caching proxy — avoids redundant queries
    if (this.cache.has(table)) {
      console.log(`Cache hit for ${table}`);
      return this.cache.get(table)!;
    }
    const result = this.getDb().query(table);
    this.cache.set(table, result);
    return result;
  }
}

const db = new DatabaseProxy(); // no connection yet!
db.query("users");  // connects + queries
db.query("users");  // cache hit — no query
```

**Real-world examples:** Virtual proxies for large images, protection proxies for auth checks, caching proxies for API calls.

---

### 12. Command

Encapsulates a request as an object, allowing parameterization, queueing, and undo/redo.

**Use when:** Undo/redo systems, macro recording, job queues, transactional operations.

```ts
abstract class Command {
  abstract execute(): void;
  abstract undo(): void;
}

class AddTextCommand extends Command {
  private document: TextDocument;
  private text: string;
  private position: number;

  constructor(document: TextDocument, text: string, position: number) {
    super();
    this.document = document;
    this.text = text;
    this.position = position;
  }

  execute(): void {
    this.document.insert(this.text, this.position);
  }

  undo(): void {
    this.document.remove(this.position, this.text.length);
  }
}

class DeleteTextCommand extends Command {
  private document: TextDocument;
  private position: number;
  private length: number;
  private deletedText: string = "";

  constructor(document: TextDocument, position: number, length: number) {
    super();
    this.document = document;
    this.position = position;
    this.length = length;
  }

  execute(): void {
    this.deletedText = this.document.getText(this.position, this.length);
    this.document.remove(this.position, this.length);
  }

  undo(): void {
    this.document.insert(this.deletedText, this.position);
  }
}

class TextDocument {
  private content: string = "";

  insert(text: string, pos: number): void {
    this.content = this.content.slice(0, pos) + text + this.content.slice(pos);
  }

  remove(pos: number, length: number): void {
    this.content = this.content.slice(0, pos) + this.content.slice(pos + length);
  }

  getText(pos: number, length: number): string {
    return this.content.slice(pos, pos + length);
  }
}

// Command History — enables undo/redo
class CommandHistory {
  private undoStack: Command[] = [];
  private redoStack: Command[] = [];

  execute(command: Command): void {
    command.execute();
    this.undoStack.push(command);
    this.redoStack = []; // clear redo after new action
  }

  undo(): void {
    const command = this.undoStack.pop();
    if (command) {
      command.undo();
      this.redoStack.push(command);
    }
  }

  redo(): void {
    const command = this.redoStack.pop();
    if (command) {
      command.execute();
      this.undoStack.push(command);
    }
  }
}

// Usage
const doc = new TextDocument();
const cmdHistory = new CommandHistory();

cmdHistory.execute(new AddTextCommand(doc, "Hello ", 0));
cmdHistory.execute(new AddTextCommand(doc, "World", 6));

cmdHistory.undo();

cmdHistory.redo();
```

---

### 13. Iterator

Provides a way to access elements of a collection sequentially without exposing its underlying representation.

**Use when:** Custom collections, tree/graph traversals, paginated results, stream processing.

```ts
class NumericRange implements Iterable<number> {
  private start: number;
  private end: number;
  private step: number;

  constructor(start: number, end: number, step: number = 1) {
    this.start = start;
    this.end = end;
    this.step = step;
  }

  [Symbol.iterator](): Iterator<number> {
    let current = this.start;
    const end = this.end;
    const step = this.step;

    return {
      next: (): IteratorResult<number> => {
        if (current <= end) {
          const value = current;
          current += step;
          return { value, done: false };
        }
        return { done: true, value: undefined };
      },
    };
  }
}

// Works with for...of, spread, destructuring
for (const n of new NumericRange(1, 5)) {
  console.log(n); // 1, 2, 3, 4, 5
}

console.log([...new NumericRange(0, 20, 5)]); // [0, 5, 10, 15, 20]

// Tree iterator — depth-first traversal
class TreeNode<T> implements Iterable<T> {
  private value: T;
  private children: TreeNode<T>[];

  constructor(value: T, children: TreeNode<T>[] = []) {
    this.value = value;
    this.children = children;
  }

  *[Symbol.iterator](): Generator<T> {
    yield this.value;
    for (const child of this.children) {
      yield* child; // delegate to child's iterator
    }
  }
}

const tree = new TreeNode("root", [
  new TreeNode("A", [new TreeNode("A1"), new TreeNode("A2")]),
  new TreeNode("B", [new TreeNode("B1")]),
]);

console.log([...tree]); // ["root", "A", "A1", "A2", "B", "B1"]
```

---

### 14. Chain of Responsibility

Passes a request along a chain of handlers, each deciding to process it or pass it along.

**Use when:** Middleware pipelines, validation chains, event bubbling, log level filtering.

```ts
interface HttpRequest {
  ip: string;
  headers?: Record<string, string>;
  body?: Record<string, any>;
}

interface HttpResponse {
  status: number;
  body: string;
}

abstract class Handler {
  protected next: Handler | null = null;

  setNext(handler: Handler): Handler {
    this.next = handler;
    return handler; // enables chaining
  }

  handle(request: HttpRequest): HttpResponse {
    if (this.next) return this.next.handle(request);
    return { status: 404, body: "Not Found" }; // end of chain
  }
}

class AuthHandler extends Handler {
  handle(request: HttpRequest): HttpResponse {
    if (!request.headers?.authorization) {
      return { status: 401, body: "Unauthorized" };
    }
    console.log("Auth: Passed");
    return super.handle(request);
  }
}

class RateLimitHandler extends Handler {
  private requestCounts: Map<string, number> = new Map();

  handle(request: HttpRequest): HttpResponse {
    const ip = request.ip;
    const count = (this.requestCounts.get(ip) || 0) + 1;
    this.requestCounts.set(ip, count);

    if (count > 100) {
      return { status: 429, body: "Too Many Requests" };
    }
    console.log(`Rate Limit: ${count}/100`);
    return super.handle(request);
  }
}

class ValidationHandler extends Handler {
  handle(request: HttpRequest): HttpResponse {
    if (!request.body || Object.keys(request.body).length === 0) {
      return { status: 400, body: "Empty request body" };
    }
    console.log("Validation: Passed");
    return super.handle(request);
  }
}

class FinalHandler extends Handler {
  handle(request: HttpRequest): HttpResponse {
    return { status: 200, body: "Request processed successfully" };
  }
}

// Build the chain
const auth = new AuthHandler();
const rateLimit = new RateLimitHandler();
const validation = new ValidationHandler();
const final = new FinalHandler();

auth.setNext(rateLimit).setNext(validation).setNext(final);

// Process requests
const result = auth.handle({
  ip: "192.168.1.1",
  headers: { authorization: "Bearer token123" },
  body: { data: "hello" },
});
console.log(result); // { status: 200, body: "Request processed successfully" }
```

**Real-world examples:** Express.js middleware chain, DOM event bubbling, Apache filter chains, logging level handlers.

---

## Anti-Patterns to Avoid

These are the opposite of design patterns — common bad practices that interviewers will test your awareness of.

| Anti-Pattern | What It Is | Why It's Bad | Fix |
|---|---|---|---|
| **God Object** | One class that knows/does everything | Impossible to test, maintain, or extend | Split into focused classes (SRP) |
| **Spaghetti Code** | Tangled, interdependent code with no structure | Impossible to follow or modify | Apply proper OOD principles |
| **Golden Hammer** | Using the same pattern/tool for everything | Square peg, round hole | Choose patterns based on the problem |
| **Lava Flow** | Dead code that nobody dares to delete | Confusion, technical debt | Delete unused code, use version control |
| **Copy-Paste Programming** | Duplicating code instead of abstracting | Changes must be made in N places | Extract shared logic into base class or utility |
| **Circular Dependency** | A depends on B, B depends on A | Build failures, tight coupling | Introduce interface or mediator |
| **Premature Optimization** | Optimizing before understanding the problem | Wasted effort, complex code | Profile first, optimize bottlenecks |
| **Poltergeist** | Classes that only exist to start/invoke other classes | Unnecessary indirection | Remove and call directly |

### Anti-Pattern Deep Dives — Code Examples

**God Object — the most common OOD interview red flag:**

```ts
// ❌ BAD — This class is doing everything. It knows too much.
class ApplicationManager {
  private users: any[] = [];
  private products: any[] = [];
  private orders: any[] = [];

  createUser(name: string, email: string): void { /* ... */ }
  sendWelcomeEmail(userId: string): void { /* ... */ }
  updateInventory(productId: string, qty: number): void { /* ... */ }
  processPayment(orderId: string, card: string): void { /* ... */ }
  generateSalesReport(): string { /* ... */ }
  backupDatabase(): void { /* ... */ }
  resizeProductImage(productId: string): void { /* ... */ }
}
```

> ❌ **Why this kills your codebase:**
> - **Change anything, risk everything:** A bug fix in `processPayment()` can accidentally break `createUser()` because they live in the same class — same test suite, same deployment, same file.
> - **12 developers editing one file:** Every feature team adds methods here. Merge conflicts are a daily occurrence.
> - **Unit testing is impossible:** To test `generateSalesReport()`, you must instantiate an object that also manages payments, images, and database backups — all irrelevant to reports.
> - **The class grows forever:** There's always "just one more thing" to add to `ApplicationManager`. It becomes the kitchen sink of your codebase.

```ts
// ✅ GOOD — Each class has exactly one job
class UserService { createUser(name: string, email: string): void { /* ... */ } }
class EmailService { sendWelcomeEmail(userId: string): void { /* ... */ } }
class InventoryService { updateInventory(productId: string, qty: number): void { /* ... */ } }
class PaymentService { processPayment(orderId: string, card: string): void { /* ... */ } }
class ReportService { generateSalesReport(): string { /* ... */ } }
```

> ✅ **Why focused classes win:**
> - **Isolated failures:** A bug in `PaymentService` cannot possibly break `UserService` — they don't share code or state.
> - **Independent deployment:** You can deploy a new version of `ReportService` to production without touching or testing any payment logic.
> - **Test one thing at a time:** Each service has a laser-focused test suite that tells you exactly what broke.

---

**Copy-Paste Programming — the silent multiplier of technical debt:**

```ts
// ❌ BAD — Same validation in 4 places
function registerUser(email: string) {
  if (!email.includes("@") || !email.includes(".")) throw new Error("Invalid email");
  // ...
}

function updateEmail(newEmail: string) {
  if (!newEmail.includes("@") || !newEmail.includes(".")) throw new Error("Invalid email");
  // same code, slightly different variable name
}

function inviteTeamMember(email: string) {
  if (!email.includes("@") || !email.includes(".")) throw new Error("Invalid email");
  // 3rd copy — what happens when rules change?
}
```

> ❌ **Why this becomes a nightmare:**
> - **The business rule is in 4 places:** When email validation needs to also check for a valid TLD (`.com`, `.org`), you must find and update all 4 occurrences. Miss one? Silent inconsistency in production.
> - **"I'll just copy-paste and rename" is fast now, expensive later:** Every copy is a future bug waiting to happen.

```ts
// ✅ GOOD — Validation lives in exactly one place
class Email {
  constructor(private value: string) {
    if (!value.includes("@") || !value.includes(".")) {
      throw new Error(`Invalid email: ${value}`);
    }
  }
  toString(): string { return this.value; }
}

function registerUser(email: Email) { /* email is already validated */ }
function updateEmail(newEmail: Email) { /* email is already validated */ }
function inviteTeamMember(email: Email) { /* email is already validated */ }
```

> ✅ **Why a single source of truth wins:**
> - Update validation once → all three functions benefit automatically.
> - Add TLD checking to `Email` constructor → every email in the system gets stricter validation.
> - Can't accidentally pass an invalid email — the type system enforces it.

---

## Pattern Combinations Used in Real Systems

Understanding how patterns work **together** is what separates good answers from great ones.

| System | Patterns Combined | How They Work Together |
|--------|-------------------|----------------------|
| **Web Server** | Chain of Responsibility + Strategy + Factory | Middleware chain handles requests, routing strategy selects controller, factory creates response objects |
| **Text Editor** | Command + Memento + Observer | Commands encapsulate edits, memento stores snapshots for undo, observer updates the UI |
| **Plugin System** | Factory + Strategy + Observer | Factory creates plugins, strategy selects which to run, observer notifies on events |
| **Game Engine** | State + Observer + Template Method | State manages game phases, observer handles events, template method structures the game loop |
| **E-Commerce Checkout** | Facade + Strategy + Chain of Responsibility | Facade simplifies checkout, strategy handles payment, chain validates (auth → stock → payment → shipping) |

---

## Final Tips

1. **Don't over-engineer** — use patterns when they solve a real problem, not to impress.
2. **Name your patterns** — saying "I'll use the Strategy pattern here" signals experience.
3. **Explain tradeoffs** — every pattern has a cost (complexity, indirection). Every pattern adds at least one level of indirection — justify it.
4. **Composition > Inheritance** — this is the #1 principle interviewers look for.
5. **Start simple, refactor** — build the basic version first, then introduce patterns as needed.
6. **Know when NOT to use a pattern** — explaining when a pattern is wrong shows deeper understanding than always applying one.
7. **Combine patterns** — real systems use multiple patterns together. Mentioning combinations shows architectural maturity.
8. **Practice drawing UML** — whiteboard communication is half the interview. Draw class boxes and relationship arrows quickly.
9. **Talk about extensibility** — always end with "and if we needed to add X, we'd just create a new Y class" to show your design scales.
10. **Relate to real code you've written** — "I used the Observer pattern in my project for real-time notifications" is much more powerful than textbook definitions.
