"use client";

import React, { createContext, useContext, useEffect, useState } from 'react';

type Language = 'en' | 'km';

interface LanguageContextType {
  language: Language;
  setLanguage: (lang: Language) => void;
  t: (key: string) => string;
}

const LanguageContext = createContext<LanguageContextType | undefined>(undefined);

// A simple global dictionary for core navigation and common words.
// For page-specific translations, pages can define their own dictionaries and use `language`.
export const globalTranslations: Record<string, Record<Language, string>> = {
  "Dashboard": { en: "Dashboard", km: "ផ្ទាំងគ្រប់គ្រង" },
  "Inventory": { en: "Inventory", km: "ស្តុកទំនិញ" },
  "Menu": { en: "Menu", km: "ម៉ឺនុយ" },
  "New Order": { en: "New Order", km: "ការបញ្ជាទិញថ្មី" },
  "Orders": { en: "Orders", km: "ការបញ្ជាទិញ" },
  "Staff": { en: "Staff", km: "បុគ្គលិក" },
  "Reports": { en: "Reports", km: "របាយការណ៍" },
  "Stock In / Out": { en: "Stock In / Out", km: "ស្តុកចូល / ចេញ" },
  "Settings": { en: "Settings", km: "ការកំណត់" },
  "Logout": { en: "Logout", km: "ចាកចេញ" },
  "Navigation": { en: "Navigation", km: "ការរុករក" },

  // Checkout POS Page
  "Edit": { en: "Edit", km: "កែប្រែ" },
  "New": { en: "New", km: "ថ្មី" },
  "Order": { en: "Order", km: "ការបញ្ជាទិញ" },
  "Confirm Order": { en: "Confirm Order", km: "បញ្ជាក់ការបញ្ជាទិញ" },
  "Cart": { en: "Cart", km: "កន្ត្រក" },
  "Items Selected": { en: "Items Selected", km: "មុខទំនិញបានជ្រើសរើស" },
  "Search...": { en: "Search...", km: "ស្វែងរក..." },
  "All Categories": { en: "All Categories", km: "ប្រភេទទាំងអស់" },
  "Order Summary": { en: "Order Summary", km: "សង្ខេបការបញ្ជាទិញ" },
  "Clear": { en: "Clear", km: "សម្អាត" },
  "Table": { en: "Table", km: "តុ" },
  "Location": { en: "Location", km: "ទីតាំង" },
  "Payment Method": { en: "Payment Method", km: "វិធីសាស្រ្តទូទាត់" },
  "Cash": { en: "Cash", km: "សាច់ប្រាក់" },
  "Mobile Payment": { en: "Mobile Payment", km: "ទូទាត់តាមទូរស័ព្ទ" },
  "Card": { en: "Card", km: "កាត" },
  "Total": { en: "Total", km: "សរុប" },
  "Cart is empty": { en: "Cart is empty", km: "កន្ត្រកទទេ" },
  "Sugar Level": { en: "Sugar Level", km: "កម្រិតស្ករ" },
  "Ice Level": { en: "Ice Level", km: "កម្រិតទឹកកក" },
  "Select Location": { en: "Select Location", km: "ជ្រើសរើសទីតាំង" },
  "No location found.": { en: "No location found.", km: "រកមិនឃើញទីតាំងទេ។" },
  "Table Number": { en: "Table Number", km: "លេខតុ" },
  "Select Table": { en: "Select Table", km: "ជ្រើសរើសតុ" },
  "No table found.": { en: "No table found.", km: "រកមិនឃើញតុទេ។" },
  "N/A (Takeaway)": { en: "N/A (Takeaway)", km: "មិនមាន (ខ្ចប់)" },
  "Special Instructions": { en: "Special Instructions", km: "ការណែនាំពិសេស" },
  "Total Amount": { en: "Total Amount", km: "ចំនួនសរុប" },
  "Processing...": { en: "Processing...", km: "កំពុងដំណើរការ..." },

  // Orders Page
  "View and manage customer Order history": { en: "View and manage customer Order history", km: "មើលនិងគ្រប់គ្រងប្រវត្តិការបញ្ជាទិញរបស់អតិថិជន" },
  "Active Orders": { en: "Active Orders", km: "ការបញ្ជាទិញសកម្ម" },
  "All Dates": { en: "All Dates", km: "កាលបរិច្ឆេទទាំងអស់" },
  "Order #": { en: "Order #", km: "លេខការបញ្ជាទិញ #" },
  "Location / Table": { en: "Location / Table", km: "ទីតាំង / តុ" },
  "Date": { en: "Date", km: "កាលបរិច្ឆេទ" },
  "Menu Items": { en: "Menu Items", km: "មុខម្ហូប" },
  "Status": { en: "Status", km: "ស្ថានភាព" },
  "Actions": { en: "Actions", km: "សកម្មភាព" },
  "Completed": { en: "Completed", km: "បានបញ្ចប់" },
  "Pending": { en: "Pending", km: "កំពុងរង់ចាំ" },
  "In Progress": { en: "In Progress", km: "កំពុងដំណើរការ" },
  "Cancelled": { en: "Cancelled", km: "បានលុបចោល" },
  "View Receipt": { en: "View Receipt", km: "មើលវិក័យប័ត្រ" },
  "No orders found.": { en: "No orders found.", km: "រកមិនឃើញការបញ្ជាទិញទេ។" },

  // Menu Page
  "Menu Management": { en: "Menu Management", km: "ការគ្រប់គ្រងម៉ឺនុយ" },
  "Organize your offerings and update pricing in real-time.": { en: "Organize your offerings and update pricing in real-time.", km: "រៀបចំការផ្តល់ជូនរបស់អ្នក និងធ្វើបច្ចុប្បន្នភាពតម្លៃក្នុងពេលជាក់ស្តែង។" },
  "New Category": { en: "New Category", km: "ប្រភេទថ្មី" },
  "Add Item": { en: "Add Item", km: "បន្ថែមមុខម្ហូប" },
  "All Items": { en: "All Items", km: "មុខម្ហូបទាំងអស់" },
  "items": { en: "items", km: "មុខម្ហូប" },
  "No items in this category yet.": { en: "No items in this category yet.", km: "មិនទាន់មានមុខម្ហូបក្នុងប្រភេទនេះទេ។" },
  "Add the first item": { en: "Add the first item", km: "បន្ថែមមុខម្ហូបដំបូង" },
  "Sold Out": { en: "Sold Out", km: "លក់អស់ហើយ" },
  "Edit Category": { en: "Edit Category", km: "កែប្រែប្រភេទ" },
  "Category Name": { en: "Category Name", km: "ឈ្មោះប្រភេទ" },
  "e.g. Hot Beverages": { en: "e.g. Hot Beverages", km: "ឧ. ភេសជ្ជៈក្តៅ" },
  "Update Category": { en: "Update Category", km: "ធ្វើបច្ចុប្បន្នភាពប្រភេទ" },
  "Create Category": { en: "Create Category", km: "បង្កើតប្រភេទ" },
  "Delete Category?": { en: "Delete Category?", km: "លុបប្រភេទ?" },
  "Items in this category will become uncategorized.": { en: "Items in this category will become uncategorized.", km: "មុខម្ហូបក្នុងប្រភេទនេះនឹងក្លាយជាគ្មានប្រភេទ។" },
  "Cancel": { en: "Cancel", km: "បោះបង់" },
  "Delete": { en: "Delete", km: "លុប" },
  "Delete Menu Item?": { en: "Delete Menu Item?", km: "លុបមុខម្ហូប?" },
  "Are you sure you want to delete this menu item?": { en: "Are you sure you want to delete this menu item?", km: "តើអ្នកប្រាកដជាចង់លុបមុខម្ហូបនេះទេ?" },
  "Edit Menu Item": { en: "Edit Menu Item", km: "កែប្រែមុខម្ហូប" },
  "New Menu Item": { en: "New Menu Item", km: "មុខម្ហូបថ្មី" },
  "Item Name": { en: "Item Name", km: "ឈ្មោះមុខម្ហូប" },
  "e.g. Cappuccino": { en: "e.g. Cappuccino", km: "ឧ. កាពូឈីណូ" },
  "Price": { en: "Price", km: "តម្លៃ" },
  "Category": { en: "Category", km: "ប្រភេទ" },
  "Select category": { en: "Select category", km: "ជ្រើសរើសប្រភេទ" },
  "No category found": { en: "No category found", km: "រកមិនឃើញប្រភេទ" },
  "Item Image": { en: "Item Image", km: "រូបភាពមុខម្ហូប" },
  "Current Image": { en: "Current Image", km: "រូបភាពបច្ចុប្បន្ន" },
  "Click or drag to change": { en: "Click or drag to change", km: "ចុច ឬអូសដើម្បីផ្លាស់ប្តូរ" },
  "Click to upload image": { en: "Click to upload image", km: "ចុចដើម្បីបញ្ចូលរូបភាព" },
  "JPG, PNG, GIF": { en: "JPG, PNG, GIF", km: "JPG, PNG, GIF" },
  "Item is available for sale": { en: "Item is available for sale", km: "មុខម្ហូបមានសម្រាប់លក់" },
  "Saving...": { en: "Saving...", km: "កំពុងរក្សាទុក..." },
  "Save Changes": { en: "Save Changes", km: "រក្សាទុកការផ្លាស់ប្តូរ" },
  "Create Item": { en: "Create Item", km: "បង្កើតមុខម្ហូប" },

  // Inventory Page
  "Inventory Manager": { en: "Inventory", km: "គ្រប់គ្រងស្តុក" },
  "Track and manage your cafe's ingredients and supplies": { en: "Track and manage your cafe's ingredients and supplies", km: "តាមដាន និងគ្រប់គ្រងគ្រឿងផ្សំនិងសម្ភារៈហាងកាហ្វេរបស់អ្នក" },
  "Total Ingredients": { en: "Total Ingredients", km: "គ្រឿងផ្សំសរុប" },
  "Low Stock Alerts": { en: "Low Stock Alerts", km: "ការដាស់តឿនស្តុកទាប" },
  "Out of Stock": { en: "Out of Stock", km: "អស់ពីស្តុក" },
  "All Ingredients": { en: "All Ingredients", km: "គ្រឿងផ្សំទាំងអស់" },
  "Restock by Menu Item": { en: "Restock by Menu Item", km: "បញ្ចូលស្តុកតាមមុខម្ហូប" },
  "Ingredient": { en: "Ingredient", km: "គ្រឿងផ្សំ" },
  "Current Stock": { en: "Current Stock", km: "ស្តុកបច្ចុប្បន្ន" },
  "Unit": { en: "Unit", km: "ឯកតា" },
  "Receive Stock": { en: "Receive Stock", km: "ទទួលស្តុក" },
  "No ingredients found.": { en: "No ingredients found.", km: "រកមិនឃើញគ្រឿងផ្សំទេ។" },
  "min:": { en: "min:", km: "អប្បបរមា:" },
  "Low Stock": { en: "Low Stock", km: "ស្តុកទាប" },
  "In Stock": { en: "In Stock", km: "មានក្នុងស្តុក" },
  "Add Batch": { en: "Add Batch", km: "បន្ថែមចំនួន" },
  "Click a menu item to see its ingredients, add stock, or link new ingredients — all in one place.": { en: "Click a menu item to see its ingredients, add stock, or link new ingredients — all in one place.", km: "ចុចលើមុខម្ហូបដើម្បីមើលគ្រឿងផ្សំ បន្ថែមស្តុក ឬភ្ជាប់គ្រឿងផ្សំថ្មី - ទាំងអស់នៅកន្លែងតែមួយ។" },
  "Per Item": { en: "Per Item", km: "ក្នុងមួយមុខ" },
  "Add Stock": { en: "Add Stock", km: "បន្ថែមស្តុក" },
  "No ingredients linked to this item yet.": { en: "No ingredients linked to this item yet.", km: "មិនទាន់មានគ្រឿងផ្សំភ្ជាប់ទៅនឹងមុខម្ហូបនេះទេ។" },
  "LOW": { en: "LOW", km: "ទាប" },
  "OK": { en: "OK", km: "ធម្មតា" },
  "Link Ingredient": { en: "Link Ingredient", km: "ភ្ជាប់គ្រឿងផ្សំ" },
  "Select ingredient...": { en: "Select ingredient...", km: "ជ្រើសរើសគ្រឿងផ្សំ..." },
  "No ingredient found": { en: "No ingredient found", km: "រកមិនឃើញគ្រឿងផ្សំ" },
  "Qty per item": { en: "Qty per item", km: "ចំនួនក្នុងមួយមុខ" },
  "e.g. 30": { en: "e.g. 30", km: "ឧ. 30" },
  "Link": { en: "Link", km: "ភ្ជាប់" },
  "Add New Ingredient": { en: "Add New Ingredient", km: "បន្ថែមគ្រឿងផ្សំថ្មី" },
  "Edit Ingredient": { en: "Edit Ingredient", km: "កែប្រែគ្រឿងផ្សំ" },
  "Ingredient Name": { en: "Ingredient Name", km: "ឈ្មោះគ្រឿងផ្សំ" },
  "e.g. Arabica Beans": { en: "e.g. Arabica Beans", km: "ឧ. គ្រាប់កាហ្វេអារ៉ាប៊ីកា" },
  "Initial Quantity": { en: "Initial Quantity", km: "ចំនួនដំបូង" },
  "Measurement Unit": { en: "Measurement Unit", km: "ឯកតារង្វាស់" },
  "kg, L, bags": { en: "kg, L, bags", km: "គក, លីត្រ, កញ្ចប់" },
  "Reorder Alert Level": { en: "Reorder Alert Level", km: "កម្រិតដាស់តឿនការបញ្ជាទិញ" },
  "You'll be alerted when stock falls below this amount.": { en: "You'll be alerted when stock falls below this amount.", km: "អ្នកនឹងត្រូវបានដាស់តឿននៅពេលស្តុកធ្លាក់ចុះក្រោមចំនួននេះ។" },
  "Save Ingredient": { en: "Save Ingredient", km: "រក្សាទុកគ្រឿងផ្សំ" },
  "Receive Stock Batch": { en: "Receive Stock Batch", km: "ទទួលស្តុកថ្មី" },
  "Quantity Received": { en: "Quantity Received", km: "ចំនួនដែលបានទទួល" },
  "e.g. 50": { en: "e.g. 50", km: "ឧ. 50" },
  "Expiration Date (Optional)": { en: "Expiration Date (Optional)", km: "កាលបរិច្ឆេទផុតកំណត់ (ស្រេចចិត្ត)" },
  "Receive": { en: "Receive", km: "ទទួល" },
  "Inventory History": { en: "Inventory History", km: "ប្រវត្តិស្តុក" },
  "No transactions found for this item.": { en: "No transactions found for this item.", km: "រកមិនឃើញប្រតិបត្តិការសម្រាប់មុខទំនិញនេះទេ។" },
  "Received Stock": { en: "Received Stock", km: "បានទទួលស្តុក" },
  "Stock Consumed": { en: "Stock Consumed", km: "ស្តុកដែលបានប្រើ" },

  // Staff Page
  "Staff Management": { en: "Staff Management", km: "ការគ្រប់គ្រងបុគ្គលិក" },
  "Manage employee access and roles.": { en: "Manage employee access and roles.", km: "គ្រប់គ្រងសិទ្ធិចូលប្រើ និងតួនាទីរបស់បុគ្គលិក។" },
  "Add Staff": { en: "Add Staff", km: "បន្ថែមបុគ្គលិក" },
  "Name": { en: "Name", km: "ឈ្មោះ" },
  "Email": { en: "Email", km: "អ៊ីមែល" },
  "Role": { en: "Role", km: "តួនាទី" },
  "Added On": { en: "Added On", km: "បន្ថែមនៅថ្ងៃ" },
  "Edit Staff": { en: "Edit Staff", km: "កែប្រែបុគ្គលិក" },
  "Delete Staff": { en: "Delete Staff", km: "លុបបុគ្គលិក" },
  "No staff members found.": { en: "No staff members found.", km: "រកមិនឃើញបុគ្គលិកទេ។" },
  "Edit Staff Member": { en: "Edit Staff Member", km: "កែប្រែសមាជិកបុគ្គលិក" },
  "Add New Staff": { en: "Add New Staff", km: "បន្ថែមបុគ្គលិកថ្មី" },
  "Full Name": { en: "Full Name", km: "ឈ្មោះពេញ" },
  "e.g. John Doe": { en: "e.g. John Doe", km: "ឧ. សុខ សាន្ត" },
  "Email Address": { en: "Email Address", km: "អាសយដ្ឋានអ៊ីមែល" },
  "john@cafe.com": { en: "john@cafe.com", km: "sok@cafe.com" },
  "Password": { en: "Password", km: "ពាក្យសម្ងាត់" },
  "(Leave blank to keep current)": { en: "(Leave blank to keep current)", km: "(ទុកចំហរដើម្បីរក្សាទុកពាក្យសម្ងាត់បច្ចុប្បន្ន)" },
  "Waiter": { en: "Waiter", km: "អ្នកបម្រើ" },
  "Cashier": { en: "Cashier", km: "អ្នកគិតលុយ" },
  "Admin": { en: "Admin", km: "អ្នកគ្រប់គ្រង" },
  "Select role": { en: "Select role", km: "ជ្រើសរើសតួនាទី" },
  "No role found": { en: "No role found", km: "រកមិនឃើញតួនាទី" },
  "Remove Staff Member?": { en: "Remove Staff Member?", km: "លុបសមាជិកបុគ្គលិក?" },
  "Are you sure you want to remove this staff member? They will no longer be able to log in.": { en: "Are you sure you want to remove this staff member? They will no longer be able to log in.", km: "តើអ្នកប្រាកដជាចង់លុបសមាជិកបុគ្គលិកនេះទេ? ពួកគេនឹងលែងអាចចូលប្រើប្រាស់បានទៀតហើយ។" },
  "Yes, Remove": { en: "Yes, Remove", km: "បាទ/ចាស, លុប" },

  // Tables Page
  "Tables Management": { en: "Tables Management", km: "ការគ្រប់គ្រងតុ" },
  "Manage seating layouts, locations, and table statuses.": { en: "Manage seating layouts, locations, and table statuses.", km: "គ្រប់គ្រងប្លង់កន្លែងអង្គុយ ទីតាំង និងស្ថានភាពតុ។" },
  "e.g. 15": { en: "e.g. 15", km: "ឧ. 15" },
  "Add Table": { en: "Add Table", km: "បន្ថែមតុ" },
  "Delete Table": { en: "Delete Table", km: "លុបតុ" },
  "No tables found. Add some tables to get started.": { en: "No tables found. Add some tables to get started.", km: "រកមិនឃើញតុទេ។ បន្ថែមតុខ្លះដើម្បីចាប់ផ្តើម។" },

  // Locations Page
  "Locations Management": { en: "Locations Management", km: "ការគ្រប់គ្រងទីតាំង" },
  "Create and manage custom seating zones and areas.": { en: "Create and manage custom seating zones and areas.", km: "បង្កើត និងគ្រប់គ្រងតំបន់កន្លែងអង្គុយផ្ទាល់ខ្លួន។" },
  "Location Name": { en: "Location Name", km: "ឈ្មោះទីតាំង" },
  "e.g. VIP Room": { en: "e.g. VIP Room", km: "ឧ. បន្ទប់ VIP" },
  "Add Location": { en: "Add Location", km: "បន្ថែមទីតាំង" },
  "Delete Location": { en: "Delete Location", km: "លុបទីតាំង" },
  "No locations found. Add your first zone to get started.": { en: "No locations found. Add your first zone to get started.", km: "រកមិនឃើញទីតាំងទេ។ បន្ថែមតំបន់ដំបូងរបស់អ្នកដើម្បីចាប់ផ្តើម។" },

  // Ice Levels Page
  "Ice Levels": { en: "Ice Levels", km: "កម្រិតទឹកកក" },
  "Manage ice modifiers for your menu items.": { en: "Manage ice modifiers for your menu items.", km: "គ្រប់គ្រងកម្រិតទឹកកកសម្រាប់មុខម្ហូបរបស់អ្នក។" },
  "Level Name": { en: "Level Name", km: "ឈ្មោះកម្រិត" },
  "e.g. 100%, No Ice": { en: "e.g. 100%, No Ice", km: "ឧ. 100%, គ្មានទឹកកក" },
  "Add Level": { en: "Add Level", km: "បន្ថែមកម្រិត" },
  "ACTIVE": { en: "ACTIVE", km: "សកម្ម" },
  "No ice levels found. Add your first level to get started.": { en: "No ice levels found. Add your first level to get started.", km: "រកមិនឃើញកម្រិតទឹកកកទេ។ បន្ថែមកម្រិតដំបូងរបស់អ្នកដើម្បីចាប់ផ្តើម។" },

  // Sugar Levels Page
  "Sugar Levels": { en: "Sugar Levels", km: "កម្រិតស្ករ" },
  "Manage sweetness modifiers for your menu items.": { en: "Manage sweetness modifiers for your menu items.", km: "គ្រប់គ្រងកម្រិតភាពផ្អែមសម្រាប់មុខម្ហូបរបស់អ្នក។" },
  "e.g. 100%, Less Sugar": { en: "e.g. 100%, Less Sugar", km: "ឧ. 100%, ស្ករតិច" },
  "No sugar levels found. Add your first level to get started.": { en: "No sugar levels found. Add your first level to get started.", km: "រកមិនឃើញកម្រិតស្ករទេ។ បន្ថែមកម្រិតដំបូងរបស់អ្នកដើម្បីចាប់ផ្តើម។" },

  // Payment Settings Page
  "KHQR Static Image": { en: "KHQR Static Image", km: "រូបភាព KHQR ថេរ" },
  "Upload your static KHQR for mobile payments": { en: "Upload your static KHQR for mobile payments", km: "បញ្ចូលរូបភាព KHQR ថេររបស់អ្នកសម្រាប់ការទូទាត់តាមទូរស័ព្ទ" },
  "Change Image": { en: "Change Image", km: "ផ្លាស់ប្តូររូបភាព" },
  "No KHQR Uploaded": { en: "No KHQR Uploaded", km: "មិនមាន KHQR ដែលបានបញ្ចូលទេ" },
  "Upload your bank's static KHQR code image to display it during checkout.": { en: "Upload your bank's static KHQR code image to display it during checkout.", km: "បញ្ចូលរូបភាពកូដ KHQR ថេររបស់ធនាគារអ្នកដើម្បីបង្ហាញវាក្នុងអំឡុងពេលគិតប្រាក់។" },
  "Upload Image": { en: "Upload Image", km: "បញ្ចូលរូបភាព" },
  "Uploading...": { en: "Uploading...", km: "កំពុងបញ្ចូល..." },
  "How it works": { en: "How it works", km: "របៀបដំណើរការ" },
  "Upload a screenshot or downloaded image of your KHQR.": { en: "Upload a screenshot or downloaded image of your KHQR.", km: "បញ្ចូលរូបថតអេក្រង់ ឬរូបភាពដែលបានទាញយកនៃ KHQR របស់អ្នក។" },
  "During checkout, when you select <strong>Mobile Payment</strong>, this image will automatically pop up.": { en: "During checkout, when you select <strong>Mobile Payment</strong>, this image will automatically pop up.", km: "ក្នុងអំឡុងពេលគិតប្រាក់ នៅពេលអ្នកជ្រើសរើស <strong>ការទូទាត់តាមទូរស័ព្ទ</strong> រូបភាពនេះនឹងលេចឡើងដោយស្វ័យប្រវត្តិ។" },
  "Show the screen to the customer to scan and pay.": { en: "Show the screen to the customer to scan and pay.", km: "បង្ហាញអេក្រង់ទៅកាន់អតិថិជនដើម្បីស្កេន និងបង់ប្រាក់។" },
  "Once you verify the transaction on your bank app, click <strong>Payment Received</strong> to complete the order.": { en: "Once you verify the transaction on your bank app, click <strong>Payment Received</strong> to complete the order.", km: "នៅពេលដែលអ្នកផ្ទៀងផ្ទាត់ប្រតិបត្តិការនៅលើកម្មវិធីធនាគាររបស់អ្នក សូមចុច <strong>ទទួលបានការទូទាត់</strong> ដើម្បីបញ្ចប់ការបញ្ជាទិញ។" },

  // Reports - Orders Page
  "All Statuses": { en: "All Statuses", km: "ស្ថានភាពទាំងអស់" },
  "All Payments": { en: "All Payments", km: "ការទូទាត់ទាំងអស់" },
  "Orders Report": { en: "Orders Report", km: "របាយការណ៍ការបញ្ជាទិញ" },
  "Detailed breakdown of your orders based on the selected filters.": { en: "Detailed breakdown of your orders based on the selected filters.", km: "ការបំបែកលម្អិតនៃការបញ្ជាទិញរបស់អ្នកដោយផ្អែកលើតម្រងដែលបានជ្រើសរើស។" },
  "Select Status": { en: "Select Status", km: "ជ្រើសរើសស្ថានភាព" },
  "No status found.": { en: "No status found.", km: "រកមិនឃើញស្ថានភាព។" },
  "Select Payment": { en: "Select Payment", km: "ជ្រើសរើសការទូទាត់" },
  "No payment found.": { en: "No payment found.", km: "រកមិនឃើញការទូទាត់។" },
  "to": { en: "to", km: "ដល់" },
  "Total Orders": { en: "Total Orders", km: "ការបញ្ជាទិញសរុប" },
  "Total Revenue": { en: "Total Revenue", km: "ប្រាក់ចំណូលសរុប" },
  "Avg Order Value": { en: "Avg Order Value", km: "តម្លៃការបញ្ជាទិញមធ្យម" },
  "Payment": { en: "Payment", km: "ការទូទាត់" },
  "Discount": { en: "Discount", km: "ការបញ្ចុះតម្លៃ" },
  "Loading report data...": { en: "Loading report data...", km: "កំពុងទាញយកទិន្នន័យរបាយការណ៍..." },
  "No orders found matching criteria.": { en: "No orders found matching criteria.", km: "រកមិនឃើញការបញ្ជាទិញដែលត្រូវនឹងលក្ខណៈវិនិច្ឆ័យទេ។" },

  // Reports - Menu Page
  "Menu Report": { en: "Menu Report", km: "របាយការណ៍ម៉ឺនុយ" },
  "Analytics on menu item performance and popularity.": { en: "Analytics on menu item performance and popularity.", km: "ការវិភាគលើដំណើរការមុខម្ហូប និងប្រជាប្រិយភាព។" },
  "Filter by item name...": { en: "Filter by item name...", km: "ត្រងតាមឈ្មោះមុខទំនិញ..." },
  "No items found.": { en: "No items found.", km: "រកមិនឃើញមុខទំនិញទេ។" },
  "Items Sold": { en: "Items Sold", km: "មុខទំនិញដែលបានលក់" },
  "Top Category": { en: "Top Category", km: "ប្រភេទកំពូល" },
  "Highest Grossing": { en: "Highest Grossing", km: "ប្រាក់ចំណូលខ្ពស់បំផុត" },
  "Rank": { en: "Rank", km: "ចំណាត់ថ្នាក់" },
  "Quantity Sold": { en: "Quantity Sold", km: "បរិមាណដែលបានលក់" },
  "Revenue": { en: "Revenue", km: "ប្រាក់ចំណូល" },
  "No menu items sold in this period.": { en: "No menu items sold in this period.", km: "មិនមានមុខម្ហូបលក់ក្នុងអំឡុងពេលនេះទេ។" },
  "No items match your filter.": { en: "No items match your filter.", km: "គ្មានមុខទំនិញណាត្រូវគ្នានឹងតម្រងរបស់អ្នកទេ។" },

  // Reports - Stock Page
  "Stock Report": { en: "Stock Report", km: "របាយការណ៍ស្តុក" },
  "Detailed log of all inventory transactions.": { en: "Detailed log of all inventory transactions.", km: "កំណត់ហេតុលម្អិតនៃប្រតិបត្តិការស្តុកទាំងអស់។" },
  "Total Stock In": { en: "Total Stock In", km: "ស្តុកចូលសរុប" },
  "Total Stock Out": { en: "Total Stock Out", km: "ស្តុកចេញសរុប" },
  "Net Flow": { en: "Net Flow", km: "លំហូរសុទ្ធ" },
  "Type": { en: "Type", km: "ប្រភេទ" },
  "Quantity": { en: "Quantity", km: "បរិមាណ" },
  "Reason": { en: "Reason", km: "មូលហេតុ" },
  "No inventory transactions found for this period.": { en: "No inventory transactions found for this period.", km: "រកមិនឃើញប្រតិបត្តិការស្តុកសម្រាប់រយៈពេលនេះទេ។" },
  "STOCK IN": { en: "STOCK IN", km: "ស្តុកចូល" },
  "STOCK OUT": { en: "STOCK OUT", km: "ស្តុកចេញ" },

  // Receipt Modal
  "Receipt": { en: "Receipt", km: "វិក្កយបត្រ" },
  "Date & Time": { en: "Date & Time", km: "កាលបរិច្ឆេទ & ម៉ោង" },
  "Items Summary": { en: "Items Summary", km: "សេចក្តីសង្ខេបមុខទំនិញ" },
  "Thank you for your visit!": { en: "Thank you for your visit!", km: "សូមអរគុណសម្រាប់ការអញ្ជើញមក!" },
  "Please come again": { en: "Please come again", km: "សូមអញ្ជើញមកម្តងទៀត" },
  "Print": { en: "Print", km: "បោះពុម្ព" },

  // KHQR Modal
  "KHQR Payment": { en: "KHQR Payment", km: "ការទូទាត់តាម KHQR" },
  "Scan to Pay": { en: "Scan to Pay", km: "ស្កេនដើម្បីបង់ប្រាក់" },
  "Total Amount Due": { en: "Total Amount Due", km: "ចំនួនទឹកប្រាក់សរុបដែលត្រូវបង់" },
  "Payment Received": { en: "Payment Received", km: "ទទួលបានការទូទាត់" },
  "Cancel Payment": { en: "Cancel Payment", km: "បោះបង់ការទូទាត់" },

  // Dashboard Page
  "Welcome back,": { en: "Welcome back,", km: "សូមស្វាគមន៍ត្រឡប់មកវិញ," },
  "You are logged in as": { en: "You are logged in as", km: "អ្នកបានចូលក្នុងនាមជា" },
  "POS / Orders": { en: "POS / Orders", km: "POS / ការបញ្ជាទិញ" },
  "Take new orders and manage current ones.": { en: "Take new orders and manage current ones.", km: "ទទួលការបញ្ជាទិញថ្មី និងគ្រប់គ្រងការបញ្ជាទិញបច្ចុប្បន្ន។" },
  "Manage seating and table statuses.": { en: "Manage seating and table statuses.", km: "គ្រប់គ្រងកន្លែងអង្គុយនិងស្ថានភាពតុ។" },
  "Add or edit categories and menu items.": { en: "Add or edit categories and menu items.", km: "បន្ថែមឬកែប្រែប្រភេទនិងមុខម្ហូប។" },

  // Settings Page
  "Configure your cafe preferences and infrastructure": { en: "Configure your cafe preferences and infrastructure", km: "កំណត់រចនាសម្ព័ន្ធហាងកាហ្វេ និងហេដ្ឋារចនាសម្ព័ន្ធរបស់អ្នក" },
  "Tables": { en: "Tables", km: "តុ" },
  "Manage seating, table statuses, and mapping.": { en: "Manage seating, table statuses, and mapping.", km: "គ្រប់គ្រងកន្លែងអង្គុយ ស្ថានភាពតុ និងផែនទី។" },
  "Locations": { en: "Locations", km: "ទីតាំង" },
  "Create custom zones and seating areas.": { en: "Create custom zones and seating areas.", km: "បង្កើតតំបន់ និងកន្លែងអង្គុយផ្ទាល់ខ្លួន។" },
  "Manage sweetness modifiers for drinks.": { en: "Manage sweetness modifiers for drinks.", km: "គ្រប់គ្រងកម្រិតភាពផ្អែមសម្រាប់ភេសជ្ជៈ។" },
  "Manage ice modifiers for drinks.": { en: "Manage ice modifiers for drinks.", km: "គ្រប់គ្រងកម្រិតទឹកកកសម្រាប់ភេសជ្ជៈ។" },
  "Payment Setup": { en: "Payment Setup", km: "ការកំណត់ការទូទាត់" },
  "Configure KHQR and mobile payments.": { en: "Configure KHQR and mobile payments.", km: "កំណត់ការទូទាត់ KHQR និងទូរស័ព្ទដៃ។" },
  
  // Wi-Fi Settings
  "Wi-Fi Settings": { en: "Wi-Fi Settings", km: "ការកំណត់ Wi-Fi" },
  "Manage store Wi-Fi for customer receipts.": { en: "Manage store Wi-Fi for customer receipts.", km: "គ្រប់គ្រង Wi-Fi ហាងសម្រាប់វិក្កយបត្រអតិថិជន។" },
  "Wi-Fi Network Name (SSID)": { en: "Wi-Fi Network Name (SSID)", km: "ឈ្មោះបណ្តាញ Wi-Fi (SSID)" },
  "e.g. Cafe_Guest": { en: "e.g. Cafe_Guest", km: "ឧ. Cafe_Guest" },
  "Wi-Fi Password": { en: "Wi-Fi Password", km: "ពាក្យសម្ងាត់ Wi-Fi" },
  "Leave blank if no password": { en: "Leave blank if no password", km: "ទុកចំហរប្រសិនបើគ្មានពាក្យសម្ងាត់" },
  "Wi-Fi settings saved successfully!": { en: "Wi-Fi settings saved successfully!", km: "ការកំណត់ Wi-Fi បានរក្សាទុកដោយជោគជ័យ!" },
  "Failed to save settings.": { en: "Failed to save settings.", km: "បរាជ័យក្នុងការរក្សាទុកការកំណត់។" },
  "Manage the Wi-Fi credentials displayed on customer receipts.": { en: "Manage the Wi-Fi credentials displayed on customer receipts.", km: "គ្រប់គ្រងអត្តសញ្ញាណ Wi-Fi ដែលបង្ហាញនៅលើវិក្កយបត្រអតិថិជន។" },
  "Save Settings": { en: "Save Settings", km: "រក្សាទុកការកំណត់" },
  "Wi-Fi Access": { en: "Wi-Fi Access", km: "ការចូលប្រើ Wi-Fi" },
  "Network:": { en: "Network:", km: "បណ្តាញ:" },
  "Password:": { en: "Password:", km: "ពាក្យសម្ងាត់:" },
  
  // Confirm Modal Defaults
  "Remove": { en: "Remove", km: "ដកចេញ" },
  
  "Delete Ice Level?": { en: "Delete Ice Level?", km: "លុបកម្រិតទឹកកក?" },
  "Are you sure you want to delete this ice level? This action cannot be undone.": { en: "Are you sure you want to delete this ice level? This action cannot be undone.", km: "តើអ្នកប្រាកដជាចង់លុបកម្រិតទឹកកកនេះទេ? សកម្មភាពនេះមិនអាចត្រឡប់វិញបានទេ។" },
  
  "Delete Sugar Level?": { en: "Delete Sugar Level?", km: "លុបកម្រិតស្ករ?" },
  "Are you sure you want to delete this sugar level? This action cannot be undone.": { en: "Are you sure you want to delete this sugar level? This action cannot be undone.", km: "តើអ្នកប្រាកដជាចង់លុបកម្រិតស្ករនេះទេ? សកម្មភាពនេះមិនអាចត្រឡប់វិញបានទេ។" },
  
  "Delete Table?": { en: "Delete Table?", km: "លុបតុ?" },
  "Are you sure you want to delete this table? This action cannot be undone.": { en: "Are you sure you want to delete this table? This action cannot be undone.", km: "តើអ្នកប្រាកដជាចង់លុបតុនេះទេ? សកម្មភាពនេះមិនអាចត្រឡប់វិញបានទេ។" },
  
  "Delete Location?": { en: "Delete Location?", km: "លុបទីតាំង?" },
  "Are you sure you want to delete this location? Tables currently assigned to it will retain the name string, but it won't be selectable for new tables.": { en: "Are you sure you want to delete this location? Tables currently assigned to it will retain the name string, but it won't be selectable for new tables.", km: "តើអ្នកប្រាកដជាចង់លុបទីតាំងនេះទេ? តុដែលបានកំណត់នាពេលបច្ចុប្បន្ននឹងរក្សាឈ្មោះ ប៉ុន្តែវានឹងមិនអាចជ្រើសរើសសម្រាប់តុថ្មីបានទេ។" },
  
  "Delete Network?": { en: "Delete Network?", km: "លុបបណ្តាញ?" },
  "Are you sure you want to delete this network? This action cannot be undone.": { en: "Are you sure you want to delete this network? This action cannot be undone.", km: "តើអ្នកប្រាកដជាចង់លុបបណ្តាញនេះទេ? សកម្មភាពនេះមិនអាចត្រឡប់វិញបានទេ។" },
  
  "Delete Item?": { en: "Delete Item?", km: "លុបទំនិញ?" },
  "Are you sure you want to delete this inventory item? This action cannot be undone.": { en: "Are you sure you want to delete this inventory item? This action cannot be undone.", km: "តើអ្នកប្រាកដជាចង់លុបទំនិញនេះទេ? សកម្មភាពនេះមិនអាចត្រឡប់វិញបានទេ។" },
  
  "Remove Ingredient?": { en: "Remove Ingredient?", km: "ដកគ្រឿងផ្សំចេញ?" },
  "Remove this ingredient from the recipe?": { en: "Remove this ingredient from the recipe?", km: "ដកគ្រឿងផ្សំនេះចេញពីរូបមន្តមែនទេ?" }
};

export const LanguageProvider = ({ children }: { children: React.ReactNode }) => {
  const [language, setLanguageState] = useState<Language>('en');

  useEffect(() => {
    const savedLang = localStorage.getItem('app_language') as Language;
    if (savedLang && (savedLang === 'en' || savedLang === 'km')) {
      setLanguageState(savedLang);
    }
  }, []);

  const setLanguage = (lang: Language) => {
    setLanguageState(lang);
    localStorage.setItem('app_language', lang);
  };

  const t = (key: string): string => {
    if (globalTranslations[key] && globalTranslations[key][language]) {
      return globalTranslations[key][language];
    }
    return key;
  };

  return (
    <LanguageContext.Provider value={{ language, setLanguage, t }}>
      {children}
    </LanguageContext.Provider>
  );
};

export const useLanguage = () => {
  const context = useContext(LanguageContext);
  if (context === undefined) {
    throw new Error('useLanguage must be used within a LanguageProvider');
  }
  return context;
};
