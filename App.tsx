import { useState, useMemo } from "react";
import {
  LayoutDashboard, Package, ShoppingCart, Users, UserCog,
  BarChart3, LogOut, Plus, Search, Edit2, Trash2,
  AlertTriangle, TrendingUp, DollarSign, ArrowUpRight,
  ArrowDownRight, Bell, X, Check, Store, Eye, EyeOff,
  CreditCard, Banknote, Receipt, RefreshCw, Archive,
} from "lucide-react";
import {
  AreaChart, Area, BarChart, Bar, XAxis, YAxis,
  CartesianGrid, Tooltip, ResponsiveContainer,
} from "recharts";

// ─── Types ──────────────────────────────────────────────────────────────────

type Role = "admin" | "manager" | "cashier";
type Module =
  | "dashboard" | "products" | "inventory" | "pos"
  | "transactions" | "reports" | "employees" | "customers";
type TxStatus = "completed" | "refunded" | "pending";
type EmpStatus = "active" | "inactive";

interface User {
  id: number; name: string; username: string; password: string;
  role: Role; initials: string; email: string;
}
interface Product {
  id: string; name: string; category: string;
  price: number; cost: number; stock: number; threshold: number;
}
interface Transaction {
  id: string; customer: string; cashier: string; items: number;
  total: number; payment: string; date: string; time: string; status: TxStatus;
}
interface Employee {
  id: string; name: string; role: Role; email: string;
  phone: string; status: EmpStatus; hireDate: string;
}
interface Customer {
  id: string; name: string; email: string; phone: string;
  totalSpent: number; visits: number; lastVisit: string;
}
interface CartItem { product: Product; qty: number; }

// ─── Static Data ─────────────────────────────────────────────────────────────

const USERS: User[] = [
  { id: 1, name: "Alex Rivera", username: "admin", password: "admin123", role: "admin", initials: "AR", email: "alex@bizpos.com" },
  { id: 2, name: "Morgan Chen", username: "manager", password: "mgr123", role: "manager", initials: "MC", email: "morgan@bizpos.com" },
  { id: 3, name: "Sam Taylor", username: "cashier", password: "cash123", role: "cashier", initials: "ST", email: "sam@bizpos.com" },
];

const INIT_PRODUCTS: Product[] = [
  { id: "PRD-001", name: "Wireless Headphones", category: "Electronics", price: 89.99, cost: 42.00, stock: 45, threshold: 10 },
  { id: "PRD-002", name: "Laptop Stand", category: "Accessories", price: 34.99, cost: 12.00, stock: 8, threshold: 10 },
  { id: "PRD-003", name: "USB-C Cable 2m", category: "Accessories", price: 12.99, cost: 3.50, stock: 120, threshold: 20 },
  { id: "PRD-004", name: "Mechanical Keyboard", category: "Electronics", price: 129.99, cost: 65.00, stock: 22, threshold: 8 },
  { id: "PRD-005", name: "Monitor Light Bar", category: "Electronics", price: 49.99, cost: 18.00, stock: 6, threshold: 10 },
  { id: "PRD-006", name: "Mouse Pad XL", category: "Accessories", price: 19.99, cost: 5.00, stock: 55, threshold: 15 },
  { id: "PRD-007", name: "Webcam 1080p", category: "Electronics", price: 74.99, cost: 35.00, stock: 4, threshold: 8 },
  { id: "PRD-008", name: "Desk Organizer", category: "Office", price: 27.99, cost: 9.00, stock: 33, threshold: 10 },
  { id: "PRD-009", name: "Notebook A5", category: "Office", price: 8.99, cost: 2.50, stock: 200, threshold: 30 },
  { id: "PRD-010", name: "Ergonomic Wrist Rest", category: "Accessories", price: 22.99, cost: 8.00, stock: 3, threshold: 8 },
];

const INIT_TRANSACTIONS: Transaction[] = [
  { id: "TXN-0041", customer: "Alice Johnson", cashier: "Sam Taylor", items: 3, total: 124.50, payment: "Card", date: "Jul 17, 2026", time: "2:34 PM", status: "completed" },
  { id: "TXN-0040", customer: "Robert Kim", cashier: "Sam Taylor", items: 1, total: 89.99, payment: "Cash", date: "Jul 17, 2026", time: "2:18 PM", status: "completed" },
  { id: "TXN-0039", customer: "Maria Santos", cashier: "Sam Taylor", items: 5, total: 67.45, payment: "Card", date: "Jul 17, 2026", time: "1:55 PM", status: "completed" },
  { id: "TXN-0038", customer: "David Osei", cashier: "Sam Taylor", items: 2, total: 44.98, payment: "Card", date: "Jul 17, 2026", time: "1:22 PM", status: "refunded" },
  { id: "TXN-0037", customer: "Emma Liu", cashier: "Sam Taylor", items: 4, total: 189.95, payment: "Card", date: "Jul 17, 2026", time: "11:48 AM", status: "completed" },
  { id: "TXN-0036", customer: "James Okafor", cashier: "Sam Taylor", items: 2, total: 57.98, payment: "Cash", date: "Jul 16, 2026", time: "4:30 PM", status: "completed" },
  { id: "TXN-0035", customer: "Nina Patel", cashier: "Morgan Chen", items: 1, total: 129.99, payment: "Card", date: "Jul 16, 2026", time: "3:15 PM", status: "completed" },
  { id: "TXN-0034", customer: "Carlos Ruiz", cashier: "Sam Taylor", items: 3, total: 85.97, payment: "Cash", date: "Jul 16, 2026", time: "2:00 PM", status: "completed" },
];

const EMPLOYEES_DATA: Employee[] = [
  { id: "EMP-001", name: "Alex Rivera", role: "admin", email: "alex@bizpos.com", phone: "+1 555-0101", status: "active", hireDate: "Jan 15, 2022" },
  { id: "EMP-002", name: "Morgan Chen", role: "manager", email: "morgan@bizpos.com", phone: "+1 555-0102", status: "active", hireDate: "Mar 8, 2023" },
  { id: "EMP-003", name: "Sam Taylor", role: "cashier", email: "sam@bizpos.com", phone: "+1 555-0103", status: "active", hireDate: "Jun 22, 2024" },
  { id: "EMP-004", name: "Priya Gupta", role: "cashier", email: "priya@bizpos.com", phone: "+1 555-0104", status: "active", hireDate: "Sep 1, 2024" },
  { id: "EMP-005", name: "Tom Weiss", role: "cashier", email: "tom@bizpos.com", phone: "+1 555-0105", status: "inactive", hireDate: "Feb 14, 2023" },
];

const CUSTOMERS_DATA: Customer[] = [
  { id: "CUS-001", name: "Alice Johnson", email: "alice@email.com", phone: "+1 555-1001", totalSpent: 842.50, visits: 12, lastVisit: "Jul 17, 2026" },
  { id: "CUS-002", name: "Robert Kim", email: "robert@email.com", phone: "+1 555-1002", totalSpent: 1204.00, visits: 18, lastVisit: "Jul 17, 2026" },
  { id: "CUS-003", name: "Maria Santos", email: "maria@email.com", phone: "+1 555-1003", totalSpent: 430.75, visits: 7, lastVisit: "Jul 17, 2026" },
  { id: "CUS-004", name: "David Osei", email: "david@email.com", phone: "+1 555-1004", totalSpent: 295.45, visits: 5, lastVisit: "Jul 17, 2026" },
  { id: "CUS-005", name: "Emma Liu", email: "emma@email.com", phone: "+1 555-1005", totalSpent: 2180.90, visits: 31, lastVisit: "Jul 17, 2026" },
  { id: "CUS-006", name: "James Okafor", email: "james@email.com", phone: "+1 555-1006", totalSpent: 567.80, visits: 9, lastVisit: "Jul 16, 2026" },
  { id: "CUS-007", name: "Nina Patel", email: "nina@email.com", phone: "+1 555-1007", totalSpent: 1089.00, visits: 14, lastVisit: "Jul 16, 2026" },
];

const SALES_CHART = [
  { day: "Mon", sales: 3240, profit: 1180 },
  { day: "Tue", sales: 4150, profit: 1520 },
  { day: "Wed", sales: 2890, profit: 980 },
  { day: "Thu", sales: 5620, profit: 2100 },
  { day: "Fri", sales: 6890, profit: 2580 },
  { day: "Sat", sales: 8240, profit: 3120 },
  { day: "Sun", sales: 4320, profit: 1640 },
];

// ─── Helpers ─────────────────────────────────────────────────────────────────

const fmt = (n: number) => `$${n.toFixed(2)}`;
const TAX_RATE = 0.08;
const SLAB = { fontFamily: "'Roboto Slab', serif" };

const roleColor: Record<Role, string> = {
  admin: "bg-purple-500/15 text-purple-400 border-purple-500/30",
  manager: "bg-blue-500/15 text-blue-400 border-blue-500/30",
  cashier: "bg-emerald-500/15 text-emerald-400 border-emerald-500/30",
};
const txColor: Record<TxStatus, string> = {
  completed: "bg-emerald-500/15 text-emerald-400",
  refunded: "bg-amber-500/15 text-amber-400",
  pending: "bg-slate-500/15 text-slate-400",
};

const NAV: { id: Module; label: string; icon: React.ElementType; roles: Role[] }[] = [
  { id: "dashboard", label: "Dashboard", icon: LayoutDashboard, roles: ["admin", "manager", "cashier"] },
  { id: "pos", label: "New Sale", icon: ShoppingCart, roles: ["admin", "manager", "cashier"] },
  { id: "products", label: "Products", icon: Package, roles: ["admin", "manager"] },
  { id: "inventory", label: "Inventory", icon: Archive, roles: ["admin", "manager"] },
  { id: "transactions", label: "Transactions", icon: Receipt, roles: ["admin", "manager", "cashier"] },
  { id: "reports", label: "Reports", icon: BarChart3, roles: ["admin", "manager"] },
  { id: "employees", label: "Employees", icon: UserCog, roles: ["admin"] },
  { id: "customers", label: "Customers", icon: Users, roles: ["admin", "manager"] },
];

const MODULE_TITLES: Record<Module, string> = {
  dashboard: "Dashboard",
  products: "Product Management",
  inventory: "Inventory",
  pos: "New Sale",
  transactions: "Transactions",
  reports: "Reports",
  employees: "Employees",
  customers: "Customers",
};

// ─── Shared UI ────────────────────────────────────────────────────────────────

function Btn({ children, onClick, variant = "primary", sm, disabled, className = "" }: {
  children: React.ReactNode; onClick?: () => void;
  variant?: "primary" | "secondary" | "danger"; sm?: boolean;
  disabled?: boolean; className?: string;
}) {
  const base = `inline-flex items-center gap-2 font-medium rounded-md transition-colors cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed ${sm ? "px-3 py-1.5 text-xs" : "px-4 py-2 text-sm"}`;
  const v = {
    primary: "bg-primary hover:bg-emerald-400 text-primary-foreground",
    secondary: "bg-secondary hover:bg-secondary/70 text-foreground border border-border",
    danger: "bg-destructive hover:opacity-90 text-destructive-foreground",
  }[variant];
  return <button onClick={onClick} disabled={disabled} className={`${base} ${v} ${className}`}>{children}</button>;
}

function Badge({ label, color }: { label: string; color: string }) {
  return <span className={`text-xs px-2 py-0.5 rounded border font-medium ${color}`}>{label}</span>;
}

function THead({ cols }: { cols: string[] }) {
  return (
    <thead>
      <tr className="border-b border-border bg-secondary/40">
        {cols.map(c => (
          <th key={c} className="text-left text-xs font-medium text-muted-foreground px-5 py-3 uppercase tracking-wide whitespace-nowrap">{c}</th>
        ))}
      </tr>
    </thead>
  );
}

// ─── Login ────────────────────────────────────────────────────────────────────

function Login({ onLogin }: { onLogin: (u: User) => void }) {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [showPw, setShowPw] = useState(false);
  const [error, setError] = useState("");

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    const u = USERS.find(u => u.username === username && u.password === password);
    if (u) { onLogin(u); } else { setError("Invalid username or password."); }
  };

  const fill = (u: User) => { setUsername(u.username); setPassword(u.password); setError(""); };

  return (
    <div className="min-h-screen bg-background flex items-center justify-center p-4">
      <div className="w-full max-w-sm">
        <div className="text-center mb-8">
          <div className="inline-flex items-center gap-2.5 mb-2">
            <div className="w-10 h-10 rounded-xl bg-primary flex items-center justify-center shadow-lg shadow-primary/20">
              <Store className="w-5 h-5 text-white" />
            </div>
            <span className="text-2xl font-bold text-foreground" style={SLAB}>BizPOS</span>
          </div>
          <p className="text-muted-foreground text-sm">Business Point of Sale System</p>
        </div>

        <div className="bg-card border border-border rounded-xl p-7">
          <h2 className="text-lg font-semibold text-foreground mb-5" style={SLAB}>Sign in</h2>
          <form onSubmit={submit} className="space-y-4">
            <div>
              <label className="block text-xs font-medium text-muted-foreground mb-1.5">Username</label>
              <input value={username} onChange={e => { setUsername(e.target.value); setError(""); }}
                className="w-full bg-secondary border border-border rounded-md px-3 py-2.5 text-foreground text-sm focus:outline-none focus:ring-1 focus:ring-primary focus:border-primary transition-colors"
                placeholder="Enter username" autoComplete="username" />
            </div>
            <div>
              <label className="block text-xs font-medium text-muted-foreground mb-1.5">Password</label>
              <div className="relative">
                <input type={showPw ? "text" : "password"} value={password}
                  onChange={e => { setPassword(e.target.value); setError(""); }}
                  className="w-full bg-secondary border border-border rounded-md px-3 py-2.5 pr-10 text-foreground text-sm focus:outline-none focus:ring-1 focus:ring-primary focus:border-primary transition-colors"
                  placeholder="Enter password" autoComplete="current-password" />
                <button type="button" onClick={() => setShowPw(s => !s)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground transition-colors">
                  {showPw ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>
            {error && (
              <p className="text-red-400 text-xs flex items-center gap-1.5">
                <AlertTriangle className="w-3.5 h-3.5 shrink-0" />{error}
              </p>
            )}
            <Btn className="w-full justify-center py-2.5" onClick={undefined}>Sign In</Btn>
          </form>

          <div className="mt-6 pt-5 border-t border-border">
            <p className="text-xs text-muted-foreground text-center mb-3">Demo accounts — click to fill</p>
            <div className="grid grid-cols-3 gap-2">
              {USERS.map(u => (
                <button key={u.id} onClick={() => fill(u)}
                  className="bg-secondary hover:bg-secondary/70 border border-border rounded-lg p-2.5 text-center transition-all hover:border-primary/40 group">
                  <div className={`inline-block text-xs px-1.5 py-0.5 rounded border font-medium mb-1 ${roleColor[u.role]}`}>{u.role}</div>
                  <div className="text-xs text-muted-foreground group-hover:text-foreground transition-colors font-mono">{u.username}</div>
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

// ─── Sidebar ──────────────────────────────────────────────────────────────────

function Sidebar({ user, module, setModule, onLogout, lowStock }: {
  user: User; module: Module; setModule: (m: Module) => void; onLogout: () => void; lowStock: number;
}) {
  const nav = NAV.filter(n => n.roles.includes(user.role));
  return (
    <aside className="fixed left-0 top-0 h-full w-56 bg-card border-r border-border flex flex-col z-40">
      <div className="h-14 flex items-center gap-2.5 px-4 border-b border-border">
        <div className="w-7 h-7 rounded-lg bg-primary flex items-center justify-center shadow-sm shadow-primary/30 shrink-0">
          <Store className="w-4 h-4 text-white" />
        </div>
        <span className="font-bold text-foreground" style={SLAB}>BizPOS</span>
      </div>

      <nav className="flex-1 p-2 space-y-0.5 overflow-y-auto" style={{ scrollbarWidth: "none" }}>
        <p className="text-xs font-semibold text-muted-foreground/60 uppercase tracking-wider px-3 pt-3 pb-2">Menu</p>
        {nav.map(item => {
          const Icon = item.icon;
          const active = module === item.id;
          return (
            <button key={item.id} onClick={() => setModule(item.id)}
              className={`w-full flex items-center gap-2.5 px-3 py-2 rounded-md text-sm transition-all ${
                active ? "bg-primary/15 text-primary font-medium" : "text-muted-foreground hover:text-foreground hover:bg-secondary"
              }`}>
              <Icon className="w-4 h-4 shrink-0" />
              <span className="flex-1 text-left">{item.label}</span>
              {item.id === "inventory" && lowStock > 0 && (
                <span className="bg-amber-500/20 text-amber-400 text-xs px-1.5 py-0.5 rounded-full font-medium leading-none">{lowStock}</span>
              )}
            </button>
          );
        })}
      </nav>

      <div className="p-2 border-t border-border">
        <div className="flex items-center gap-2.5 px-3 py-2 rounded-md hover:bg-secondary transition-colors">
          <div className="w-7 h-7 rounded-full bg-primary/20 flex items-center justify-center shrink-0">
            <span className="text-xs font-bold text-primary">{user.initials}</span>
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-xs font-medium text-foreground truncate">{user.name}</p>
            <p className="text-xs text-muted-foreground capitalize">{user.role}</p>
          </div>
          <button onClick={onLogout} className="text-muted-foreground hover:text-destructive transition-colors" title="Sign out">
            <LogOut className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>
    </aside>
  );
}

// ─── Header ───────────────────────────────────────────────────────────────────

function Header({ title, user, lowStock }: { title: string; user: User; lowStock: number }) {
  return (
    <header className="fixed top-0 left-56 right-0 h-14 bg-card/90 backdrop-blur border-b border-border flex items-center justify-between px-6 z-30">
      <h1 className="font-semibold text-foreground" style={SLAB}>{title}</h1>
      <div className="flex items-center gap-3">
        {lowStock > 0 && (
          <div className="flex items-center gap-1.5 text-amber-400 text-xs bg-amber-500/10 border border-amber-500/20 px-3 py-1.5 rounded-full">
            <AlertTriangle className="w-3.5 h-3.5" />{lowStock} low stock
          </div>
        )}
        <Badge label={user.role} color={roleColor[user.role]} />
        <div className="w-7 h-7 rounded-full bg-primary/20 flex items-center justify-center">
          <span className="text-xs font-bold text-primary">{user.initials}</span>
        </div>
      </div>
    </header>
  );
}

// ─── Dashboard ────────────────────────────────────────────────────────────────

function StatCard({ label, value, sub, icon: Icon, color, trend }: {
  label: string; value: string; sub: string; icon: React.ElementType; color: string; trend?: "up" | "down";
}) {
  return (
    <div className="bg-card border border-border rounded-xl p-5 flex items-start justify-between">
      <div>
        <p className="text-xs text-muted-foreground uppercase tracking-wider mb-2">{label}</p>
        <p className="text-2xl font-bold text-foreground font-mono leading-none">{value}</p>
        <p className="text-xs text-muted-foreground mt-2 flex items-center gap-1">
          {trend === "up" && <ArrowUpRight className="w-3 h-3 text-emerald-400" />}
          {trend === "down" && <ArrowDownRight className="w-3 h-3 text-red-400" />}
          {sub}
        </p>
      </div>
      <div className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${color}`}>
        <Icon className="w-5 h-5" />
      </div>
    </div>
  );
}

function Dashboard({ products, transactions }: { products: Product[]; transactions: Transaction[] }) {
  const todayTxs = transactions.filter(t => t.date === "Jul 17, 2026" && t.status === "completed");
  const todaySales = todayTxs.reduce((s, t) => s + t.total, 0);
  const todayProfit = todaySales * 0.375;
  const lowStock = products.filter(p => p.stock <= p.threshold).length;
  const recent = transactions.slice(0, 5);

  return (
    <div className="space-y-5">
      <div className="grid grid-cols-4 gap-4">
        <StatCard label="Today's Sales" value={fmt(todaySales)} sub="↑ 12% from yesterday" icon={DollarSign} color="bg-emerald-500/15 text-emerald-400" trend="up" />
        <StatCard label="Total Products" value={String(products.length)} sub={`${products.filter(p => p.stock > 0).length} in stock`} icon={Package} color="bg-blue-500/15 text-blue-400" />
        <StatCard label="Low Stock Alerts" value={String(lowStock)} sub="items need restocking" icon={AlertTriangle} color="bg-amber-500/15 text-amber-400" />
        <StatCard label="Today's Profit" value={fmt(todayProfit)} sub="37.5% margin" icon={TrendingUp} color="bg-purple-500/15 text-purple-400" trend="up" />
      </div>

      <div className="grid grid-cols-3 gap-4">
        <div className="col-span-2 bg-card border border-border rounded-xl p-5">
          <div className="flex items-center justify-between mb-4">
            <div>
              <p className="font-semibold text-foreground text-sm" style={SLAB}>Weekly Sales</p>
              <p className="text-xs text-muted-foreground">Jul 11 – Jul 17, 2026</p>
            </div>
            <div className="flex items-center gap-4 text-xs text-muted-foreground">
              <span className="flex items-center gap-1.5"><span className="w-2 h-2 rounded-full bg-primary inline-block" />Sales</span>
              <span className="flex items-center gap-1.5"><span className="w-2 h-2 rounded-full bg-purple-400 inline-block" />Profit</span>
            </div>
          </div>
          <ResponsiveContainer width="100%" height={200}>
            <AreaChart data={SALES_CHART} margin={{ top: 4, right: 0, left: -24, bottom: 0 }}>
              <defs>
                <linearGradient id="gSales" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#10b981" stopOpacity={0.18} />
                  <stop offset="95%" stopColor="#10b981" stopOpacity={0} />
                </linearGradient>
                <linearGradient id="gProfit" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#a78bfa" stopOpacity={0.18} />
                  <stop offset="95%" stopColor="#a78bfa" stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid stroke="rgba(255,255,255,0.04)" />
              <XAxis dataKey="day" tick={{ fill: "#7d8590", fontSize: 11 }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fill: "#7d8590", fontSize: 11 }} axisLine={false} tickLine={false} />
              <Tooltip
                contentStyle={{ background: "#161d27", border: "1px solid rgba(48,64,84,0.8)", borderRadius: "8px", color: "#e6edf3", fontSize: "12px" }}
                formatter={(val: number) => [`$${val.toLocaleString()}`, ""]}
              />
              <Area type="monotone" dataKey="sales" stroke="#10b981" strokeWidth={2} fill="url(#gSales)" dot={false} />
              <Area type="monotone" dataKey="profit" stroke="#a78bfa" strokeWidth={2} fill="url(#gProfit)" dot={false} />
            </AreaChart>
          </ResponsiveContainer>
        </div>

        <div className="bg-card border border-border rounded-xl p-5 space-y-4">
          <p className="font-semibold text-foreground text-sm" style={SLAB}>Today at a Glance</p>
          {[
            { label: "Transactions", value: String(todayTxs.length), icon: Receipt },
            { label: "Items Sold", value: String(todayTxs.reduce((s, t) => s + t.items, 0)), icon: Package },
            { label: "Cash Sales", value: fmt(todayTxs.filter(t => t.payment === "Cash").reduce((s, t) => s + t.total, 0)), icon: Banknote },
            { label: "Card Sales", value: fmt(todayTxs.filter(t => t.payment === "Card").reduce((s, t) => s + t.total, 0)), icon: CreditCard },
          ].map(item => (
            <div key={item.label} className="flex items-center gap-2.5">
              <div className="w-7 h-7 rounded-lg bg-secondary flex items-center justify-center shrink-0">
                <item.icon className="w-3.5 h-3.5 text-muted-foreground" />
              </div>
              <span className="text-sm text-muted-foreground flex-1">{item.label}</span>
              <span className="font-mono text-sm font-semibold text-foreground">{item.value}</span>
            </div>
          ))}
          <div className="pt-2 border-t border-border flex justify-between text-sm">
            <span className="text-muted-foreground">Low Stock Items</span>
            <span className={`font-mono font-semibold ${lowStock > 0 ? "text-amber-400" : "text-foreground"}`}>{lowStock}</span>
          </div>
        </div>
      </div>

      <div className="bg-card border border-border rounded-xl overflow-hidden">
        <div className="px-5 py-3.5 border-b border-border flex items-center justify-between">
          <p className="font-semibold text-foreground text-sm" style={SLAB}>Recent Transactions</p>
          <Bell className="w-4 h-4 text-muted-foreground" />
        </div>
        <table className="w-full text-sm">
          <THead cols={["Transaction ID", "Customer", "Items", "Amount", "Payment", "Status"]} />
          <tbody>
            {recent.map((tx, i) => (
              <tr key={tx.id} className={`hover:bg-secondary/30 transition-colors ${i < recent.length - 1 ? "border-b border-border/50" : ""}`}>
                <td className="px-5 py-3 font-mono text-xs text-primary">{tx.id}</td>
                <td className="px-5 py-3 text-foreground">{tx.customer}</td>
                <td className="px-5 py-3 text-muted-foreground">{tx.items}</td>
                <td className="px-5 py-3 font-mono font-semibold text-foreground">{fmt(tx.total)}</td>
                <td className="px-5 py-3 text-muted-foreground">{tx.payment}</td>
                <td className="px-5 py-3"><span className={`text-xs px-2 py-0.5 rounded-full font-medium ${txColor[tx.status]}`}>{tx.status}</span></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

// ─── Products ─────────────────────────────────────────────────────────────────

type ProductForm = { name: string; category: string; price: string; cost: string; stock: string; threshold: string; };

function Products({ products, setProducts }: { products: Product[]; setProducts: (p: Product[]) => void }) {
  const [search, setSearch] = useState("");
  const [modal, setModal] = useState<{ mode: "add" | "edit"; product?: Product } | null>(null);
  const [deleteId, setDeleteId] = useState<string | null>(null);
  const [form, setForm] = useState<ProductForm>({ name: "", category: "Electronics", price: "", cost: "", stock: "", threshold: "10" });

  const filtered = useMemo(() =>
    products.filter(p => [p.name, p.id, p.category].some(s => s.toLowerCase().includes(search.toLowerCase()))),
    [products, search]);

  const openAdd = () => {
    setForm({ name: "", category: "Electronics", price: "", cost: "", stock: "", threshold: "10" });
    setModal({ mode: "add" });
  };
  const openEdit = (p: Product) => {
    setForm({ name: p.name, category: p.category, price: String(p.price), cost: String(p.cost), stock: String(p.stock), threshold: String(p.threshold) });
    setModal({ mode: "edit", product: p });
  };
  const save = () => {
    if (!form.name.trim() || !form.price) return;
    if (modal?.mode === "add") {
      setProducts([...products, {
        id: `PRD-${String(products.length + 1).padStart(3, "0")}`,
        name: form.name.trim(), category: form.category,
        price: parseFloat(form.price) || 0, cost: parseFloat(form.cost) || 0,
        stock: parseInt(form.stock) || 0, threshold: parseInt(form.threshold) || 10,
      }]);
    } else if (modal?.mode === "edit" && modal.product) {
      setProducts(products.map(p => p.id === modal.product!.id
        ? { ...p, name: form.name.trim(), category: form.category, price: parseFloat(form.price) || 0, cost: parseFloat(form.cost) || 0, stock: parseInt(form.stock) || 0, threshold: parseInt(form.threshold) || 10 }
        : p));
    }
    setModal(null);
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center gap-3">
        <div className="relative flex-1 max-w-sm">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <input value={search} onChange={e => setSearch(e.target.value)}
            placeholder="Search by ID, name, or category…"
            className="w-full bg-card border border-border rounded-lg pl-9 pr-3 py-2 text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-1 focus:ring-primary" />
        </div>
        <Btn onClick={openAdd}><Plus className="w-4 h-4" />Add Product</Btn>
      </div>

      <div className="bg-card border border-border rounded-xl overflow-hidden">
        <table className="w-full text-sm">
          <THead cols={["Product ID", "Name", "Category", "Selling Price", "Cost Price", "Stock", "Actions"]} />
          <tbody>
            {filtered.map((p, i) => (
              <tr key={p.id} className={`hover:bg-secondary/30 transition-colors ${i < filtered.length - 1 ? "border-b border-border/50" : ""}`}>
                <td className="px-5 py-3 font-mono text-xs text-primary">{p.id}</td>
                <td className="px-5 py-3 font-medium text-foreground">{p.name}</td>
                <td className="px-5 py-3"><span className="text-xs bg-secondary text-muted-foreground px-2 py-0.5 rounded">{p.category}</span></td>
                <td className="px-5 py-3 font-mono text-foreground">{fmt(p.price)}</td>
                <td className="px-5 py-3 font-mono text-muted-foreground">{fmt(p.cost)}</td>
                <td className="px-5 py-3">
                  <span className={`font-mono text-sm font-semibold ${p.stock <= p.threshold ? "text-amber-400" : "text-foreground"}`}>
                    {p.stock}{p.stock <= p.threshold && <AlertTriangle className="w-3 h-3 inline ml-1 mb-0.5 text-amber-400" />}
                  </span>
                </td>
                <td className="px-5 py-3">
                  <div className="flex items-center gap-1">
                    <button onClick={() => openEdit(p)} className="p-1.5 text-muted-foreground hover:text-primary hover:bg-primary/10 rounded transition-colors"><Edit2 className="w-3.5 h-3.5" /></button>
                    <button onClick={() => setDeleteId(p.id)} className="p-1.5 text-muted-foreground hover:text-destructive hover:bg-destructive/10 rounded transition-colors"><Trash2 className="w-3.5 h-3.5" /></button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        {filtered.length === 0 && <p className="text-center py-12 text-muted-foreground text-sm">No products found.</p>}
      </div>

      {modal && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="bg-card border border-border rounded-xl w-full max-w-md p-6">
            <div className="flex items-center justify-between mb-5">
              <h3 className="font-semibold text-foreground" style={SLAB}>{modal.mode === "add" ? "Add New Product" : "Edit Product"}</h3>
              <button onClick={() => setModal(null)} className="text-muted-foreground hover:text-foreground"><X className="w-5 h-5" /></button>
            </div>
            <div className="grid grid-cols-2 gap-3">
              {(["name", "category", "price", "cost", "stock", "threshold"] as const).map(field => (
                <div key={field} className={field === "name" ? "col-span-2" : ""}>
                  <label className="block text-xs font-medium text-muted-foreground mb-1 capitalize">
                    {field === "threshold" ? "Low Stock Alert" : field}
                  </label>
                  <input
                    type={["price", "cost", "stock", "threshold"].includes(field) ? "number" : "text"}
                    value={form[field]}
                    onChange={e => setForm(f => ({ ...f, [field]: e.target.value }))}
                    className="w-full bg-secondary border border-border rounded-lg px-3 py-2 text-sm text-foreground focus:outline-none focus:ring-1 focus:ring-primary"
                    step={["price", "cost"].includes(field) ? "0.01" : "1"} min="0" />
                </div>
              ))}
            </div>
            <div className="flex gap-3 mt-5">
              <Btn variant="secondary" onClick={() => setModal(null)} className="flex-1 justify-center">Cancel</Btn>
              <Btn onClick={save} className="flex-1 justify-center">{modal.mode === "add" ? "Add Product" : "Save Changes"}</Btn>
            </div>
          </div>
        </div>
      )}

      {deleteId && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="bg-card border border-border rounded-xl w-full max-w-sm p-6 text-center">
            <div className="w-12 h-12 rounded-full bg-destructive/15 flex items-center justify-center mx-auto mb-4">
              <Trash2 className="w-6 h-6 text-destructive" />
            </div>
            <h3 className="font-semibold text-foreground mb-1" style={SLAB}>Delete Product?</h3>
            <p className="text-sm text-muted-foreground mb-5">This action cannot be undone.</p>
            <div className="flex gap-3">
              <Btn variant="secondary" onClick={() => setDeleteId(null)} className="flex-1 justify-center">Cancel</Btn>
              <Btn variant="danger" onClick={() => { setProducts(products.filter(p => p.id !== deleteId)); setDeleteId(null); }} className="flex-1 justify-center">Delete</Btn>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

// ─── Inventory ────────────────────────────────────────────────────────────────

function Inventory({ products, setProducts }: { products: Product[]; setProducts: (p: Product[]) => void }) {
  const [filter, setFilter] = useState<"all" | "low" | "out">("all");
  const filtered = products.filter(p => {
    if (filter === "low") return p.stock > 0 && p.stock <= p.threshold;
    if (filter === "out") return p.stock === 0;
    return true;
  });

  return (
    <div className="space-y-4">
      <div className="flex gap-2 flex-wrap">
        {([["all", `All (${products.length})`], ["low", `Low Stock (${products.filter(p => p.stock > 0 && p.stock <= p.threshold).length})`], ["out", `Out of Stock (${products.filter(p => p.stock === 0).length})`]] as const).map(([f, label]) => (
          <button key={f} onClick={() => setFilter(f)}
            className={`px-4 py-1.5 rounded-full text-sm font-medium transition-colors ${filter === f ? "bg-primary text-primary-foreground" : "bg-card border border-border text-muted-foreground hover:text-foreground"}`}>
            {label}
          </button>
        ))}
      </div>

      <div className="bg-card border border-border rounded-xl overflow-hidden">
        <table className="w-full text-sm">
          <THead cols={["Product ID", "Name", "Category", "In Stock", "Threshold", "Status", "Action"]} />
          <tbody>
            {filtered.map((p, i) => {
              const isOut = p.stock === 0;
              const isLow = !isOut && p.stock <= p.threshold;
              return (
                <tr key={p.id} className={`hover:bg-secondary/30 transition-colors ${i < filtered.length - 1 ? "border-b border-border/50" : ""}`}>
                  <td className="px-5 py-3 font-mono text-xs text-primary">{p.id}</td>
                  <td className="px-5 py-3 font-medium text-foreground">{p.name}</td>
                  <td className="px-5 py-3"><span className="text-xs bg-secondary text-muted-foreground px-2 py-0.5 rounded">{p.category}</span></td>
                  <td className="px-5 py-3 font-mono font-semibold text-foreground">{p.stock}</td>
                  <td className="px-5 py-3 font-mono text-muted-foreground">{p.threshold}</td>
                  <td className="px-5 py-3">
                    <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${isOut ? "bg-red-500/15 text-red-400" : isLow ? "bg-amber-500/15 text-amber-400" : "bg-emerald-500/15 text-emerald-400"}`}>
                      {isOut ? "Out of Stock" : isLow ? "Low Stock" : "In Stock"}
                    </span>
                  </td>
                  <td className="px-5 py-3">
                    {(isLow || isOut) && (
                      <button onClick={() => setProducts(products.map(pr => pr.id === p.id ? { ...pr, stock: pr.threshold * 5 } : pr))}
                        className="flex items-center gap-1.5 text-xs text-primary hover:text-emerald-300 bg-primary/10 hover:bg-primary/20 px-3 py-1 rounded-md transition-colors">
                        <RefreshCw className="w-3 h-3" />Restock
                      </button>
                    )}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
        {filtered.length === 0 && <p className="text-center py-12 text-muted-foreground text-sm">No items match this filter.</p>}
      </div>
    </div>
  );
}

// ─── POS Terminal ─────────────────────────────────────────────────────────────

function POS({ products, transactions, setTransactions, user }: {
  products: Product[]; transactions: Transaction[]; setTransactions: (t: Transaction[]) => void; user: User;
}) {
  const [cart, setCart] = useState<CartItem[]>([]);
  const [search, setSearch] = useState("");
  const [payMethod, setPayMethod] = useState<"Card" | "Cash">("Card");
  const [receipt, setReceipt] = useState<Transaction | null>(null);

  const available = useMemo(() =>
    products.filter(p => p.stock > 0 && [p.name, p.id].some(s => s.toLowerCase().includes(search.toLowerCase()))),
    [products, search]);

  const addToCart = (p: Product) => {
    setCart(c => {
      const ex = c.find(i => i.product.id === p.id);
      return ex ? c.map(i => i.product.id === p.id ? { ...i, qty: i.qty + 1 } : i) : [...c, { product: p, qty: 1 }];
    });
  };

  const updateQty = (id: string, delta: number) => {
    setCart(c => c.map(i => i.product.id === id ? { ...i, qty: Math.max(0, i.qty + delta) } : i).filter(i => i.qty > 0));
  };

  const subtotal = cart.reduce((s, i) => s + i.product.price * i.qty, 0);
  const tax = subtotal * TAX_RATE;
  const total = subtotal + tax;

  const processPayment = () => {
    if (cart.length === 0) return;
    const now = new Date();
    const tx: Transaction = {
      id: `TXN-${String(transactions.length + 42).padStart(4, "0")}`,
      customer: "Walk-in Customer", cashier: user.name,
      items: cart.reduce((s, i) => s + i.qty, 0),
      total, payment: payMethod,
      date: "Jul 17, 2026",
      time: now.toLocaleTimeString("en-US", { hour: "numeric", minute: "2-digit", hour12: true }),
      status: "completed",
    };
    setTransactions([tx, ...transactions]);
    setReceipt(tx);
    setCart([]);
  };

  return (
    <div className="flex gap-4" style={{ height: "calc(100vh - 3.5rem - 3rem - 3rem)" }}>
      <div className="flex-1 flex flex-col gap-3 min-w-0">
        <div className="relative shrink-0">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <input value={search} onChange={e => setSearch(e.target.value)}
            placeholder="Search products to add…"
            className="w-full bg-card border border-border rounded-lg pl-9 pr-3 py-2.5 text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-1 focus:ring-primary" />
        </div>
        <div className="grid grid-cols-3 gap-3 overflow-y-auto pb-2" style={{ scrollbarWidth: "none" }}>
          {available.map(p => (
            <button key={p.id} onClick={() => addToCart(p)}
              className="bg-card border border-border rounded-xl p-4 text-left hover:border-primary/50 hover:bg-primary/5 transition-all group">
              <div className="text-xs text-muted-foreground font-mono mb-1">{p.id}</div>
              <div className="text-sm font-medium text-foreground group-hover:text-primary transition-colors line-clamp-2 mb-3 leading-snug">{p.name}</div>
              <div className="flex items-end justify-between">
                <span className="font-mono font-bold text-foreground">{fmt(p.price)}</span>
                <span className="text-xs text-muted-foreground">{p.stock} left</span>
              </div>
            </button>
          ))}
          {available.length === 0 && (
            <div className="col-span-3 flex items-center justify-center py-20 text-muted-foreground text-sm">No products found.</div>
          )}
        </div>
      </div>

      <div className="w-72 flex flex-col bg-card border border-border rounded-xl overflow-hidden shrink-0">
        <div className="px-4 py-3 border-b border-border">
          <p className="font-semibold text-foreground text-sm" style={SLAB}>Current Sale</p>
          <p className="text-xs text-muted-foreground">{cart.reduce((s, i) => s + i.qty, 0)} item(s)</p>
        </div>
        <div className="flex-1 overflow-y-auto p-3 space-y-2" style={{ scrollbarWidth: "none" }}>
          {cart.length === 0
            ? (
              <div className="flex flex-col items-center justify-center h-32 text-muted-foreground">
                <ShoppingCart className="w-8 h-8 mb-2 opacity-20" />
                <span className="text-sm">Cart is empty</span>
              </div>
            )
            : cart.map(item => (
              <div key={item.product.id} className="flex items-center gap-2 bg-secondary rounded-lg p-2.5">
                <div className="flex-1 min-w-0">
                  <p className="text-xs font-medium text-foreground truncate leading-snug">{item.product.name}</p>
                  <p className="text-xs text-muted-foreground font-mono">{fmt(item.product.price)}</p>
                </div>
                <div className="flex items-center gap-1 shrink-0">
                  <button onClick={() => updateQty(item.product.id, -1)} className="w-5 h-5 rounded bg-card text-muted-foreground hover:text-foreground text-sm flex items-center justify-center transition-colors">−</button>
                  <span className="text-xs font-mono w-4 text-center text-foreground">{item.qty}</span>
                  <button onClick={() => updateQty(item.product.id, 1)} className="w-5 h-5 rounded bg-card text-muted-foreground hover:text-foreground text-sm flex items-center justify-center transition-colors">+</button>
                </div>
                <span className="text-xs font-mono font-semibold text-foreground w-12 text-right">{fmt(item.product.price * item.qty)}</span>
              </div>
            ))
          }
        </div>

        <div className="border-t border-border p-4 space-y-2.5">
          <div className="flex justify-between text-sm text-muted-foreground">
            <span>Subtotal</span><span className="font-mono">{fmt(subtotal)}</span>
          </div>
          <div className="flex justify-between text-sm text-muted-foreground">
            <span>Tax (8%)</span><span className="font-mono">{fmt(tax)}</span>
          </div>
          <div className="flex justify-between font-bold text-foreground border-t border-border pt-2.5">
            <span style={SLAB}>Total</span>
            <span className="font-mono text-primary text-lg leading-none">{fmt(total)}</span>
          </div>
          <div className="flex gap-2 pt-0.5">
            {(["Card", "Cash"] as const).map(m => (
              <button key={m} onClick={() => setPayMethod(m)}
                className={`flex-1 flex items-center justify-center gap-1.5 py-2 rounded-lg text-xs font-medium transition-colors border ${payMethod === m ? "bg-primary/15 border-primary text-primary" : "border-border text-muted-foreground hover:text-foreground"}`}>
                {m === "Card" ? <CreditCard className="w-3.5 h-3.5" /> : <Banknote className="w-3.5 h-3.5" />}{m}
              </button>
            ))}
          </div>
          <button onClick={processPayment} disabled={cart.length === 0}
            className="w-full bg-primary hover:bg-emerald-400 disabled:opacity-40 disabled:cursor-not-allowed text-primary-foreground font-semibold py-2.5 rounded-lg text-sm transition-colors">
            Charge {total > 0 ? fmt(total) : "—"}
          </button>
        </div>
      </div>

      {receipt && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="bg-card border border-border rounded-xl w-full max-w-sm p-6">
            <div className="text-center mb-6">
              <div className="w-14 h-14 rounded-full bg-emerald-500/15 flex items-center justify-center mx-auto mb-3">
                <Check className="w-7 h-7 text-emerald-400" />
              </div>
              <h3 className="font-bold text-foreground text-lg" style={SLAB}>Payment Successful</h3>
              <p className="text-xs text-muted-foreground mt-1">{receipt.date} · {receipt.time}</p>
            </div>
            <div className="bg-secondary rounded-xl p-4 space-y-2.5 text-sm mb-5">
              {[
                ["Receipt #", <span className="font-mono text-primary">{receipt.id}</span>],
                ["Cashier", receipt.cashier],
                ["Items", String(receipt.items)],
                ["Payment", receipt.payment],
              ].map(([label, value]) => (
                <div key={String(label)} className="flex justify-between text-muted-foreground">
                  <span>{label}</span><span className="text-foreground">{value}</span>
                </div>
              ))}
              <div className="flex justify-between font-bold text-foreground border-t border-border pt-2.5 mt-1">
                <span>Total Paid</span>
                <span className="font-mono text-primary text-lg">{fmt(receipt.total)}</span>
              </div>
            </div>
            <Btn onClick={() => setReceipt(null)} className="w-full justify-center py-2.5">Done</Btn>
          </div>
        </div>
      )}
    </div>
  );
}

// ─── Transactions ─────────────────────────────────────────────────────────────

function Transactions({ transactions }: { transactions: Transaction[] }) {
  const [filter, setFilter] = useState<"all" | TxStatus>("all");
  const [search, setSearch] = useState("");

  const filtered = useMemo(() =>
    transactions.filter(t =>
      (filter === "all" || t.status === filter) &&
      [t.customer, t.id, t.cashier].some(s => s.toLowerCase().includes(search.toLowerCase()))
    ), [transactions, filter, search]);

  const revenue = filtered.filter(t => t.status === "completed").reduce((s, t) => s + t.total, 0);

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center gap-3">
        <div className="relative max-w-xs flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <input value={search} onChange={e => setSearch(e.target.value)}
            placeholder="Search by ID or customer…"
            className="w-full bg-card border border-border rounded-lg pl-9 pr-3 py-2 text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-1 focus:ring-primary" />
        </div>
        <div className="flex gap-2 ml-auto flex-wrap">
          {(["all", "completed", "refunded", "pending"] as const).map(f => (
            <button key={f} onClick={() => setFilter(f)}
              className={`px-3 py-1.5 rounded-full text-xs font-medium capitalize transition-colors ${filter === f ? "bg-primary text-primary-foreground" : "bg-card border border-border text-muted-foreground hover:text-foreground"}`}>
              {f}
            </button>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-2 gap-4 max-w-xs">
        <div className="bg-card border border-border rounded-xl px-4 py-3 flex items-center gap-2.5">
          <DollarSign className="w-4 h-4 text-primary shrink-0" />
          <div><p className="text-xs text-muted-foreground">Revenue</p><p className="font-mono font-bold text-foreground">{fmt(revenue)}</p></div>
        </div>
        <div className="bg-card border border-border rounded-xl px-4 py-3 flex items-center gap-2.5">
          <Receipt className="w-4 h-4 text-blue-400 shrink-0" />
          <div><p className="text-xs text-muted-foreground">Count</p><p className="font-mono font-bold text-foreground">{filtered.length}</p></div>
        </div>
      </div>

      <div className="bg-card border border-border rounded-xl overflow-hidden">
        <table className="w-full text-sm">
          <THead cols={["ID", "Date", "Time", "Customer", "Cashier", "Items", "Total", "Payment", "Status"]} />
          <tbody>
            {filtered.map((tx, i) => (
              <tr key={tx.id} className={`hover:bg-secondary/30 transition-colors ${i < filtered.length - 1 ? "border-b border-border/50" : ""}`}>
                <td className="px-4 py-3 font-mono text-xs text-primary">{tx.id}</td>
                <td className="px-4 py-3 text-muted-foreground text-xs whitespace-nowrap">{tx.date}</td>
                <td className="px-4 py-3 text-muted-foreground text-xs">{tx.time}</td>
                <td className="px-4 py-3 text-foreground whitespace-nowrap">{tx.customer}</td>
                <td className="px-4 py-3 text-muted-foreground whitespace-nowrap">{tx.cashier}</td>
                <td className="px-4 py-3 text-muted-foreground">{tx.items}</td>
                <td className="px-4 py-3 font-mono font-semibold text-foreground">{fmt(tx.total)}</td>
                <td className="px-4 py-3 text-muted-foreground">{tx.payment}</td>
                <td className="px-4 py-3"><span className={`text-xs px-2 py-0.5 rounded-full font-medium ${txColor[tx.status]}`}>{tx.status}</span></td>
              </tr>
            ))}
          </tbody>
        </table>
        {filtered.length === 0 && <p className="text-center py-12 text-muted-foreground text-sm">No transactions found.</p>}
      </div>
    </div>
  );
}

// ─── Reports ──────────────────────────────────────────────────────────────────

function Reports() {
  const topProducts = [
    { name: "Mechanical Keyboard", units: 18, revenue: 2339.82 },
    { name: "Wireless Headphones", units: 24, revenue: 2159.76 },
    { name: "Webcam 1080p", units: 21, revenue: 1574.79 },
    { name: "Laptop Stand", units: 35, revenue: 1224.65 },
    { name: "Monitor Light Bar", units: 22, revenue: 1099.78 },
  ];
  const max = topProducts[0].revenue;

  return (
    <div className="space-y-5">
      <div className="grid grid-cols-3 gap-4">
        {[
          { label: "This Week's Revenue", value: "$35,350", sub: "↑ 8.4% vs last week", trend: "up" },
          { label: "This Week's Profit", value: "$13,120", sub: "37.1% margin", trend: "up" },
          { label: "Avg. Transaction", value: "$87.45", sub: "↓ 2.1% vs last week", trend: "down" },
        ].map(s => (
          <div key={s.label} className="bg-card border border-border rounded-xl p-5">
            <p className="text-xs text-muted-foreground uppercase tracking-wider mb-2">{s.label}</p>
            <p className="text-3xl font-bold text-foreground font-mono leading-none">{s.value}</p>
            <p className="text-xs text-muted-foreground mt-2 flex items-center gap-1">
              {s.trend === "up" ? <ArrowUpRight className="w-3 h-3 text-emerald-400" /> : <ArrowDownRight className="w-3 h-3 text-red-400" />}
              {s.sub}
            </p>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-2 gap-5">
        <div className="bg-card border border-border rounded-xl p-5">
          <p className="font-semibold text-foreground text-sm mb-1" style={SLAB}>Daily Sales vs Profit</p>
          <p className="text-xs text-muted-foreground mb-4">Jul 11 – Jul 17, 2026</p>
          <ResponsiveContainer width="100%" height={240}>
            <BarChart data={SALES_CHART} margin={{ top: 4, right: 0, left: -20, bottom: 0 }} barCategoryGap="30%">
              <CartesianGrid stroke="rgba(255,255,255,0.04)" vertical={false} />
              <XAxis dataKey="day" tick={{ fill: "#7d8590", fontSize: 11 }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fill: "#7d8590", fontSize: 11 }} axisLine={false} tickLine={false} />
              <Tooltip
                contentStyle={{ background: "#161d27", border: "1px solid rgba(48,64,84,0.8)", borderRadius: "8px", color: "#e6edf3", fontSize: "12px" }}
                formatter={(val: number) => [`$${val.toLocaleString()}`, ""]}
              />
              <Bar dataKey="sales" fill="#10b981" radius={[3, 3, 0, 0]} name="Sales" />
              <Bar dataKey="profit" fill="#a78bfa" radius={[3, 3, 0, 0]} name="Profit" />
            </BarChart>
          </ResponsiveContainer>
        </div>

        <div className="bg-card border border-border rounded-xl p-5">
          <p className="font-semibold text-foreground text-sm mb-1" style={SLAB}>Top Products This Week</p>
          <p className="text-xs text-muted-foreground mb-5">By revenue generated</p>
          <div className="space-y-4">
            {topProducts.map((item, i) => (
              <div key={item.name} className="flex items-center gap-3">
                <span className="w-4 text-xs text-muted-foreground font-mono shrink-0">{i + 1}</span>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between mb-1.5">
                    <span className="text-sm text-foreground truncate">{item.name}</span>
                    <span className="text-xs font-mono font-semibold text-foreground ml-2 shrink-0">{fmt(item.revenue)}</span>
                  </div>
                  <div className="h-1.5 bg-secondary rounded-full overflow-hidden">
                    <div className="h-full bg-primary rounded-full transition-all" style={{ width: `${(item.revenue / max * 100).toFixed(0)}%` }} />
                  </div>
                </div>
                <span className="text-xs text-muted-foreground w-14 text-right shrink-0">{item.units} sold</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

// ─── Employees ────────────────────────────────────────────────────────────────

function Employees() {
  const [employees, setEmployees] = useState<Employee[]>(EMPLOYEES_DATA);
  const toggle = (id: string) => setEmployees(e => e.map(emp => emp.id === id ? { ...emp, status: emp.status === "active" ? "inactive" : "active" } : emp));

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div className="flex gap-3">
          <div className="bg-card border border-border rounded-lg px-4 py-2 text-sm"><span className="text-muted-foreground">Active: </span><span className="font-semibold text-foreground">{employees.filter(e => e.status === "active").length}</span></div>
          <div className="bg-card border border-border rounded-lg px-4 py-2 text-sm"><span className="text-muted-foreground">Total: </span><span className="font-semibold text-foreground">{employees.length}</span></div>
        </div>
        <Btn><Plus className="w-4 h-4" />Add Employee</Btn>
      </div>
      <div className="bg-card border border-border rounded-xl overflow-hidden">
        <table className="w-full text-sm">
          <THead cols={["ID", "Name", "Role", "Email", "Phone", "Hire Date", "Status", "Action"]} />
          <tbody>
            {employees.map((emp, i) => (
              <tr key={emp.id} className={`hover:bg-secondary/30 transition-colors ${i < employees.length - 1 ? "border-b border-border/50" : ""}`}>
                <td className="px-5 py-3 font-mono text-xs text-primary">{emp.id}</td>
                <td className="px-5 py-3">
                  <div className="flex items-center gap-2.5">
                    <div className="w-7 h-7 rounded-full bg-primary/15 flex items-center justify-center shrink-0">
                      <span className="text-xs font-bold text-primary">{emp.name.split(" ").map(n => n[0]).join("")}</span>
                    </div>
                    <span className="font-medium text-foreground whitespace-nowrap">{emp.name}</span>
                  </div>
                </td>
                <td className="px-5 py-3"><Badge label={emp.role} color={roleColor[emp.role]} /></td>
                <td className="px-5 py-3 text-muted-foreground">{emp.email}</td>
                <td className="px-5 py-3 text-muted-foreground whitespace-nowrap">{emp.phone}</td>
                <td className="px-5 py-3 text-muted-foreground whitespace-nowrap">{emp.hireDate}</td>
                <td className="px-5 py-3">
                  <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${emp.status === "active" ? "bg-emerald-500/15 text-emerald-400" : "bg-slate-500/15 text-slate-400"}`}>
                    {emp.status}
                  </span>
                </td>
                <td className="px-5 py-3">
                  <button onClick={() => toggle(emp.id)}
                    className="text-xs text-muted-foreground hover:text-foreground bg-secondary hover:bg-secondary/70 px-3 py-1 rounded-md transition-colors">
                    {emp.status === "active" ? "Deactivate" : "Activate"}
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

// ─── Customers ────────────────────────────────────────────────────────────────

function Customers() {
  const [search, setSearch] = useState("");
  const filtered = useMemo(() =>
    CUSTOMERS_DATA.filter(c => [c.name, c.email, c.id].some(s => s.toLowerCase().includes(search.toLowerCase()))),
    [search]);

  return (
    <div className="space-y-4">
      <div className="flex items-center gap-3">
        <div className="relative flex-1 max-w-sm">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <input value={search} onChange={e => setSearch(e.target.value)}
            placeholder="Search customers…"
            className="w-full bg-card border border-border rounded-lg pl-9 pr-3 py-2 text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-1 focus:ring-primary" />
        </div>
        <Btn className="ml-auto"><Plus className="w-4 h-4" />Add Customer</Btn>
      </div>

      <div className="grid grid-cols-3 gap-4 mb-1">
        <div className="bg-card border border-border rounded-xl p-4 flex items-center gap-3">
          <Users className="w-5 h-5 text-blue-400 shrink-0" />
          <div><p className="text-xs text-muted-foreground">Total Customers</p><p className="font-mono font-bold text-foreground">{CUSTOMERS_DATA.length}</p></div>
        </div>
        <div className="bg-card border border-border rounded-xl p-4 flex items-center gap-3">
          <DollarSign className="w-5 h-5 text-primary shrink-0" />
          <div><p className="text-xs text-muted-foreground">Total Revenue</p><p className="font-mono font-bold text-foreground">{fmt(CUSTOMERS_DATA.reduce((s, c) => s + c.totalSpent, 0))}</p></div>
        </div>
        <div className="bg-card border border-border rounded-xl p-4 flex items-center gap-3">
          <TrendingUp className="w-5 h-5 text-purple-400 shrink-0" />
          <div><p className="text-xs text-muted-foreground">Avg. Spend</p><p className="font-mono font-bold text-foreground">{fmt(CUSTOMERS_DATA.reduce((s, c) => s + c.totalSpent, 0) / CUSTOMERS_DATA.length)}</p></div>
        </div>
      </div>

      <div className="bg-card border border-border rounded-xl overflow-hidden">
        <table className="w-full text-sm">
          <THead cols={["ID", "Name", "Email", "Phone", "Total Spent", "Visits", "Last Visit"]} />
          <tbody>
            {filtered.map((c, i) => (
              <tr key={c.id} className={`hover:bg-secondary/30 transition-colors ${i < filtered.length - 1 ? "border-b border-border/50" : ""}`}>
                <td className="px-5 py-3 font-mono text-xs text-primary">{c.id}</td>
                <td className="px-5 py-3">
                  <div className="flex items-center gap-2.5">
                    <div className="w-7 h-7 rounded-full bg-blue-500/15 flex items-center justify-center shrink-0">
                      <span className="text-xs font-bold text-blue-400">{c.name.split(" ").map(n => n[0]).join("")}</span>
                    </div>
                    <span className="font-medium text-foreground whitespace-nowrap">{c.name}</span>
                  </div>
                </td>
                <td className="px-5 py-3 text-muted-foreground">{c.email}</td>
                <td className="px-5 py-3 text-muted-foreground whitespace-nowrap">{c.phone}</td>
                <td className="px-5 py-3 font-mono font-semibold text-foreground">{fmt(c.totalSpent)}</td>
                <td className="px-5 py-3 text-muted-foreground">{c.visits}</td>
                <td className="px-5 py-3 text-muted-foreground whitespace-nowrap">{c.lastVisit}</td>
              </tr>
            ))}
          </tbody>
        </table>
        {filtered.length === 0 && <p className="text-center py-12 text-muted-foreground text-sm">No customers found.</p>}
      </div>
    </div>
  );
}

// ─── App Root ─────────────────────────────────────────────────────────────────

export default function App() {
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [module, setModule] = useState<Module>("dashboard");
  const [products, setProducts] = useState<Product[]>(INIT_PRODUCTS);
  const [transactions, setTransactions] = useState<Transaction[]>(INIT_TRANSACTIONS);

  if (!currentUser) return <Login onLogin={u => { setCurrentUser(u); setModule("dashboard"); }} />;

  const lowStock = products.filter(p => p.stock <= p.threshold).length;

  return (
    <div className="bg-background min-h-screen">
      <Sidebar user={currentUser} module={module} setModule={setModule} onLogout={() => setCurrentUser(null)} lowStock={lowStock} />
      <div className="ml-56">
        <Header title={MODULE_TITLES[module]} user={currentUser} lowStock={lowStock} />
        <main className="pt-14 p-6 min-h-screen">
          {module === "dashboard" && <Dashboard products={products} transactions={transactions} />}
          {module === "products" && <Products products={products} setProducts={setProducts} />}
          {module === "inventory" && <Inventory products={products} setProducts={setProducts} />}
          {module === "pos" && <POS products={products} transactions={transactions} setTransactions={setTransactions} user={currentUser} />}
          {module === "transactions" && <Transactions transactions={transactions} />}
          {module === "reports" && <Reports />}
          {module === "employees" && <Employees />}
          {module === "customers" && <Customers />}
        </main>
      </div>
    </div>
  );
}
