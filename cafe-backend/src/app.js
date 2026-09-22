"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = __importDefault(require("express"));
const cors_1 = __importDefault(require("cors"));
const auth_routes_1 = __importDefault(require("./routes/auth.routes"));
// import menuRoutes from './routes/menu.routes';
// import tablesRoutes from './routes/tables.routes';
// import ordersRoutes from './routes/orders.routes';
// import inventoryRoutes from './routes/inventory.routes';
const app = (0, express_1.default)();
app.use((0, cors_1.default)());
app.use(express_1.default.json());
// Routes
app.use('/api/auth', auth_routes_1.default);
// app.use('/api/menu', menuRoutes);
// app.use('/api/tables', tablesRoutes);
// app.use('/api/orders', ordersRoutes);
// app.use('/api/inventory', inventoryRoutes);
app.get('/api/health', (req, res) => {
    res.status(200).json({ status: 'OK' });
});
const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
    console.log(`Server is running on port ${PORT}`);
});
//# sourceMappingURL=app.js.map