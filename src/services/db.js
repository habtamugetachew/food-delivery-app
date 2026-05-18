import { db } from '../firebase';
import { 
  collection, 
  getDocs, 
  addDoc, 
  updateDoc, 
  deleteDoc, 
  doc, 
  onSnapshot,
  query,
  orderBy,
  where
} from 'firebase/firestore';

// --- AUTHENTICATION ---
export const checkEmailExists = async (email) => {
  if (!db) return false;
  
  // Check in all user collections
  const collections = ['admins', 'customers', 'drivers'];
  for (const colName of collections) {
    const q = query(collection(db, colName), where("email", "==", email));
    const snapshot = await getDocs(q);
    if (!snapshot.empty) return true;
  }
  return false;
};

export const loginUser = async (email, password, role) => {
  if (!db) return { name: email.split('@')[0] }; // Mock success if no db
  
  // Hardcoded Admin Credentials
  if (role === 'admin' && email === 'habtamugetachew101@gmail.com' && password === '1234') {
    return { id: 'admin_master', name: 'Habtamu Getachew', email: email, role: 'admin' };
  }

  const colName = role === 'customer' ? 'customers' : (role === 'driver' ? 'drivers' : 'admins');
  const q = query(collection(db, colName), where("email", "==", email), where("password", "==", password));
  
  try {
    const querySnapshot = await getDocs(q);
    if (!querySnapshot.empty) {
      return { id: querySnapshot.docs[0].id, ...querySnapshot.docs[0].data() };
    }
  } catch (error) {
    console.error("Login error:", error);
  }
  return null;
};

// --- ORDERS ---
export const listenToOrders = (callback) => {
  if (!db) return () => {}; // Mock return if db isn't setup
  const q = query(collection(db, 'orders'), orderBy('createdAt', 'desc'));
  return onSnapshot(q, (snapshot) => {
    const ordersData = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
    callback(ordersData);
  });
};

export const createOrder = async (orderData) => {
  if (!db) return null;
  return await addDoc(collection(db, 'orders'), {
    ...orderData,
    createdAt: new Date().toISOString()
  });
};

export const updateOrderStatus = async (orderId, status) => {
  if (!db) return;
  const orderRef = doc(db, 'orders', orderId);
  await updateDoc(orderRef, { status });
};

// --- MENU ITEMS ---
export const listenToMenuItems = (callback) => {
  if (!db) return () => {};
  return onSnapshot(collection(db, 'menuItems'), (snapshot) => {
    const menuData = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
    callback(menuData);
  });
};

export const addMenuItem = async (itemData) => {
  if (!db) return null;
  return await addDoc(collection(db, 'menuItems'), itemData);
};

export const updateMenuItem = async (itemId, updatedData) => {
  if (!db) return;
  const itemRef = doc(db, 'menuItems', itemId);
  await updateDoc(itemRef, updatedData);
};

export const deleteMenuItem = async (itemId) => {
  if (!db) return;
  await deleteDoc(doc(db, 'menuItems', itemId));
};

export const updateAllMenuItemPrices = async (minPrice = 10) => {
  if (!db) return;
  const querySnapshot = await getDocs(collection(db, 'menuItems'));
  const updatePromises = querySnapshot.docs.map(async (docSnapshot) => {
    const data = docSnapshot.data();
    if (data.price < minPrice) {
      const itemRef = doc(db, 'menuItems', docSnapshot.id);
      await updateDoc(itemRef, { price: minPrice });
    }
  });
  await Promise.all(updatePromises);
};

// --- CUSTOMERS ---
export const listenToCustomers = (callback) => {
  if (!db) return () => {};
  return onSnapshot(collection(db, 'customers'), (snapshot) => {
    const custData = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
    callback(custData);
  });
};

export const updateCustomer = async (customerId, updatedData) => {
  if (!db) return;
  const custRef = doc(db, 'customers', customerId);
  await updateDoc(custRef, updatedData);
};

export const deleteCustomer = async (customerId) => {
  if (!db) return;
  await deleteDoc(doc(db, 'customers', customerId));
};

export const listenToCustomerOrders = (customerName, callback) => {
  if (!db) return () => {};
  const q = query(collection(db, 'orders'), orderBy('createdAt', 'desc'));
  return onSnapshot(q, (snapshot) => {
    const ordersData = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
    const customerOrders = ordersData.filter(o => o.customer === customerName);
    callback(customerOrders);
  });
};

export const deleteOrder = async (orderId) => {
  if (!db) return;
  await deleteDoc(doc(db, 'orders', orderId));
};

export const createCustomer = async (customerData) => {
  if (!db) return null;
  return await addDoc(collection(db, 'customers'), customerData);
};

export const createDriver = async (driverData) => {
  if (!db) return null;
  return await addDoc(collection(db, 'drivers'), driverData);
};

export const listenToDrivers = (callback) => {
  if (!db) return () => {};
  return onSnapshot(collection(db, 'drivers'), (snapshot) => {
    const data = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
    callback(data);
  });
};

export const updateDriver = async (driverId, updatedData) => {
  if (!db) return;
  const driverRef = doc(db, 'drivers', driverId);
  await updateDoc(driverRef, updatedData);
};

export const deleteDriver = async (driverId) => {
  if (!db) return;
  await deleteDoc(doc(db, 'drivers', driverId));
};

export const createAdmin = async (adminData) => {
  if (!db) return null;
  return await addDoc(collection(db, 'admins'), adminData);
};

// INITIAL SEEDING HELPER (Only if needed)
export const seedMockData = async () => {
  if (!db) return;
  
  const mockMenu = [
    { name: 'Gourmet Truffle Burger', category: 'Burgers', price: 650.00, status: 'Available', image: 'https://images.unsplash.com/photo-1586816001966-79b736744398?q=80&w=800&auto=format&fit=crop', rating: 4.9, prepTime: '15 min' },
    { name: 'Classic Angus Cheeseburger', category: 'Burgers', price: 520.00, status: 'Available', image: 'https://images.unsplash.com/photo-1550547660-d9450f859349?q=80&w=800&auto=format&fit=crop', rating: 4.6, prepTime: '12 min' },
    { name: 'Crispy Chicken Zinger', category: 'Burgers', price: 490.00, status: 'Available', image: 'https://images.unsplash.com/photo-1615719413546-198b25453f85?q=80&w=800&auto=format&fit=crop', rating: 4.7, prepTime: '14 min' },
    { name: 'Double Smash Burger', category: 'Burgers', price: 580.00, status: 'Available', image: 'https://images.unsplash.com/photo-1594212699903-ec8a3eca50f5?q=80&w=800&auto=format&fit=crop', rating: 4.8, prepTime: '16 min' },
    
    { name: 'Wood-Fired Pepperoni', category: 'Pizza', price: 880.00, status: 'Available', image: 'https://images.unsplash.com/photo-1628840042765-356cda07504e?q=80&w=800&auto=format&fit=crop', rating: 4.9, prepTime: '20 min' },
    { name: 'Authentic Margherita', category: 'Pizza', price: 680.00, status: 'Available', image: 'https://images.unsplash.com/photo-1574071318508-1cdbab80d002?q=80&w=800&auto=format&fit=crop', rating: 4.8, prepTime: '18 min' },
    { name: 'BBQ Chicken Supreme', category: 'Pizza', price: 820.00, status: 'Available', image: 'https://images.unsplash.com/photo-1565299624946-b28f40a0ae38?q=80&w=800&auto=format&fit=crop', rating: 4.7, prepTime: '22 min' },
    { name: 'Spicy Veggie Delight', category: 'Pizza', price: 700.00, status: 'Available', image: 'https://images.unsplash.com/photo-1590947132387-155cc02f3212?q=80&w=800&auto=format&fit=crop', rating: 4.6, prepTime: '20 min' },
    
    { name: 'Premium Salmon Salad', category: 'Healthy', price: 620.00, status: 'Available', image: 'https://images.unsplash.com/photo-1512621776951-a57141f2eefd?q=80&w=800&auto=format&fit=crop', rating: 4.9, prepTime: '15 min' },
    { name: 'Smashed Avocado Toast', category: 'Healthy', price: 280.00, status: 'Available', image: 'https://images.unsplash.com/photo-1603048297172-c92544798d5e?q=80&w=800&auto=format&fit=crop', rating: 4.7, prepTime: '10 min' },
    { name: 'Mediterranean Buddha Bowl', category: 'Healthy', price: 380.00, status: 'Available', image: 'https://images.unsplash.com/photo-1546069901-ba9599a7e63c?q=80&w=800&auto=format&fit=crop', rating: 4.8, prepTime: '12 min' },
    { name: 'Fresh Greek Salad', category: 'Healthy', price: 320.00, status: 'Available', image: 'https://images.unsplash.com/photo-1540189549336-e6e99c3679fe?q=80&w=800&auto=format&fit=crop', rating: 4.6, prepTime: '8 min' },
    
    { name: 'Iced Caramel Latte', category: 'Drinks', price: 160.00, status: 'Available', image: 'https://images.unsplash.com/photo-1461023058943-07cb1ce91100?q=80&w=800&auto=format&fit=crop', rating: 4.9, prepTime: '5 min' },
    { name: 'Tropical Mango Smoothie', category: 'Drinks', price: 150.00, status: 'Available', image: 'https://images.unsplash.com/photo-1623065422902-30a2d299bbe4?q=80&w=800&auto=format&fit=crop', rating: 4.8, prepTime: '8 min' },
    { name: 'Sparkling Mint Lemonade', category: 'Drinks', price: 90.00, status: 'Available', image: 'https://images.unsplash.com/photo-1513558161293-cdaf765ed2fd?q=80&w=800&auto=format&fit=crop', rating: 4.7, prepTime: '5 min' },
    { name: 'Premium Ethiopian Coffee', category: 'Drinks', price: 65.00, status: 'Available', image: 'https://images.unsplash.com/photo-1495474472287-4d71bcdd2085?q=80&w=800&auto=format&fit=crop', rating: 4.9, prepTime: '5 min' },
    
    { name: 'Molten Chocolate Cake', category: 'Desserts', price: 240.00, status: 'Available', image: 'https://images.unsplash.com/photo-1624353365286-3f8d62daad51?q=80&w=800&auto=format&fit=crop', rating: 4.9, prepTime: '10 min' },
    { name: 'Artisan Tiramisu', category: 'Desserts', price: 280.00, status: 'Available', image: 'https://images.unsplash.com/photo-1571877227200-a0d98ea607e9?q=80&w=800&auto=format&fit=crop', rating: 4.9, prepTime: '12 min' },
    { name: 'Berry Cheesecake', category: 'Desserts', price: 300.00, status: 'Available', image: 'https://images.unsplash.com/photo-1533134242443-d4fd215305ad?q=80&w=800&auto=format&fit=crop', rating: 4.8, prepTime: '15 min' }
  ];

  for (let item of mockMenu) {
    await addDoc(collection(db, 'menuItems'), item);
  }
  
  console.log("Mock data seeded!");
};

export const clearAndSeedMenu = async () => {
  if (!db) return;
  
  // 1. Get all existing items
  const querySnapshot = await getDocs(collection(db, 'menuItems'));
  
  // 2. Delete them
  const deletePromises = querySnapshot.docs.map(d => deleteDoc(doc(db, 'menuItems', d.id)));
  await Promise.all(deletePromises);
  
  // 3. Seed new ones
  await seedMockData();
};
