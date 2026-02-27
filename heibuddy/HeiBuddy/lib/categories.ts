export interface Category {
  id: string;
  name: string;
  slug: string;
  subcategories: Subcategory[];
}

export interface Subcategory {
  id: string;
  name: string;
  slug: string;
  description: string;
}

export const categories: Category[] = [
  {
    id: "1",
    name: "Food, Groceries & Daily Needs",
    slug: "food-groceries-daily-needs",
    subcategories: [
      {
        id: "1-1",
        name: "Food Delivery",
        slug: "food-delivery",
        description: "Order food from your favorite restaurants",
      },
      {
        id: "1-2",
        name: "Grocery Delivery",
        slug: "grocery-delivery",
        description: "Fresh groceries delivered to your doorstep",
      },
      {
        id: "1-3",
        name: "Catering Service",
        slug: "catering-service",
        description: "Professional catering for your events",
      },
    ],
  },
  {
    id: "2",
    name: "Mobility & Travel",
    slug: "mobility-travel",
    subcategories: [
      {
        id: "2-1",
        name: "Cab Booking",
        slug: "cab-booking",
        description: "Book comfortable rides instantly",
      },
      {
        id: "2-2",
        name: "Auto Booking",
        slug: "auto-booking",
        description: "Quick and affordable auto rides",
      },
      {
        id: "2-3",
        name: "Flight Booking",
        slug: "flight-booking",
        description: "Book flights to your destination",
      },
    ],
  },
  {
    id: "3",
    name: "Health, Medical & Wellness",
    slug: "health-medical-wellness",
    subcategories: [
      {
        id: "3-1",
        name: "Medicine Delivery",
        slug: "medicine-delivery",
        description: "Get medicines delivered quickly",
      },
      {
        id: "3-2",
        name: "Doctor Consultation",
        slug: "doctor-consultation",
        description: "Consult with doctors online or in-person",
      },
      {
        id: "3-3",
        name: "Ambulance",
        slug: "ambulance",
        description: "Emergency ambulance services",
      },
    ],
  },
];
