import type { SchemeCategory } from '../types/scheme';

export const SCHEME_CATEGORIES: SchemeCategory[] = [
  'Education',
  'Agriculture',
  'Women Empowerment',
  'Healthcare',
  'Employment',
  'Business',
  'Housing',
  'Social Welfare',
];

export const TARGET_AUDIENCE_FILTERS: Array<{ value: string; label: string }> = [
  { value: 'All', label: 'All Target Audiences' },
  { value: 'Students', label: 'Students & Scholars' },
  { value: 'Farmers', label: 'Farmers & Rural Households' },
  { value: 'Women', label: 'Women & Mothers' },
  { value: 'Entrepreneurs', label: 'Entrepreneurs & Street Vendors' },
  { value: 'Job Seekers', label: 'Job Seekers & Youth' },
  { value: 'Low-Income Households', label: 'Low-Income & EWS Families' },
  { value: 'Senior Citizens', label: 'Senior Citizens & Workers' },
];

export const INDIAN_STATES_AND_UTS: string[] = [
  'Andhra Pradesh',
  'Arunachal Pradesh',
  'Assam',
  'Bihar',
  'Chhattisgarh',
  'Delhi (NCT)',
  'Goa',
  'Gujarat',
  'Haryana',
  'Himachal Pradesh',
  'Jammu & Kashmir',
  'Jharkhand',
  'Karnataka',
  'Kerala',
  'Ladakh',
  'Madhya Pradesh',
  'Maharashtra',
  'Manipur',
  'Meghalaya',
  'Mizoram',
  'Nagaland',
  'Odisha',
  'Puducherry',
  'Punjab',
  'Rajasthan',
  'Sikkim',
  'Tamil Nadu',
  'Telangana',
  'Tripura',
  'Uttar Pradesh',
  'Uttarakhand',
  'West Bengal',
];

export const AGE_GROUPS = ['Under 18', '18-25', '26-40', '41-59', '60+'];

export const OCCUPATIONS = [
  'Student',
  'Farmer / Agricultural Worker',
  'Self-Employed / Entrepreneur',
  'Daily Wage / Unorganized Worker',
  'Salaried / Formal Sector',
  'Unemployed / Job Seeker',
  'Homemaker',
  'Senior Citizen / Retired',
];

export const STUDENT_STATUS_OPTIONS = [
  'Yes (School / College Student)',
  'No (Not Currently Enrolled)',
];

export const INCOME_RANGES = [
  'Below ₹2.5 Lakh',
  '₹2.5 Lakh – ₹5 Lakh',
  '₹5 Lakh – ₹8 Lakh',
  'Above ₹8 Lakh',
];

export const BENEFICIARY_CATEGORIES = [
  'Prefer not to say',
  'General',
  'EWS',
  'OBC',
  'SC',
  'ST',
  'Minority',
  'Women',
  'Persons with Disabilities (PwD)',
  'BPL / SECC Listed',
  'Small & Marginal Farmer',
  'Senior Citizen',
];
