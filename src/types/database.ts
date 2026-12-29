export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[];

export type AssetSpecs = {
  cpu?: string;
  ram?: string;
  ssd?: string;
  os?: string;
  ip_address?: string;
  ports?: number | string;
  firmware?: string;
  imei?: string;
  storage?: string;
  phone_number?: string;
  carrier?: string;
  iccid?: string;
  [key: string]: string | number | boolean | null | undefined;
};

export type Database = {
  public: {
    Tables: {
      employees: {
        Row: {
          id: string;
          emp_code: string;
          full_name: string;
          email: string | null;
          department: string | null;
          floor: string | null;
          designation: string | null;
          reports_to_employee_id: string | null;
          status: Database["public"]["Enums"]["employee_status"];
          created_at: string;
        };
        Insert: {
          id?: string;
          emp_code: string;
          full_name: string;
          email?: string | null;
          department?: string | null;
          floor?: string | null;
          designation?: string | null;
          reports_to_employee_id?: string | null;
          status?: Database["public"]["Enums"]["employee_status"];
          created_at?: string;
        };
        Update: {
          id?: string;
          emp_code?: string;
          full_name?: string;
          email?: string | null;
          department?: string | null;
          floor?: string | null;
          designation?: string | null;
          reports_to_employee_id?: string | null;
          status?: Database["public"]["Enums"]["employee_status"];
          created_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: "employees_reports_to_employee_id_fkey";
            columns: ["reports_to_employee_id"];
            isOneToOne: false;
            referencedRelation: "employees";
            referencedColumns: ["id"];
          },
        ];
      };
      assets: {
        Row: {
          id: string;
          asset_no: string;
          asset_class: Database["public"]["Enums"]["asset_class"];
          category: string;
          brand: string | null;
          model: string | null;
          serial_number: string | null;
          mac_id: string | null;
          location_floor: string | null;
          status: Database["public"]["Enums"]["asset_status"];
          specs: Json;
          purchase_date: string | null;
          warranty_expiry: string | null;
          notes: string | null;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          asset_no: string;
          asset_class: Database["public"]["Enums"]["asset_class"];
          category: string;
          brand?: string | null;
          model?: string | null;
          serial_number?: string | null;
          mac_id?: string | null;
          location_floor?: string | null;
          status?: Database["public"]["Enums"]["asset_status"];
          specs?: Json;
          purchase_date?: string | null;
          warranty_expiry?: string | null;
          notes?: string | null;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          asset_no?: string;
          asset_class?: Database["public"]["Enums"]["asset_class"];
          category?: string;
          brand?: string | null;
          model?: string | null;
          serial_number?: string | null;
          mac_id?: string | null;
          location_floor?: string | null;
          status?: Database["public"]["Enums"]["asset_status"];
          specs?: Json;
          purchase_date?: string | null;
          warranty_expiry?: string | null;
          notes?: string | null;
          created_at?: string;
          updated_at?: string;
        };
        Relationships: [];
      };
      assignments: {
        Row: {
          id: string;
          asset_id: string;
          employee_id: string | null;
          assigned_at: string;
          assigned_from: string | null;
          assigned_to: string | null;
          returned_at: string | null;
          condition_on_return: string | null;
          notes: string | null;
        };
        Insert: {
          id?: string;
          asset_id: string;
          employee_id?: string | null;
          assigned_at?: string;
          assigned_from?: string | null;
          assigned_to?: string | null;
          returned_at?: string | null;
          condition_on_return?: string | null;
          notes?: string | null;
        };
        Update: {
          id?: string;
          asset_id?: string;
          employee_id?: string | null;
          assigned_at?: string;
          assigned_from?: string | null;
          assigned_to?: string | null;
          returned_at?: string | null;
          condition_on_return?: string | null;
          notes?: string | null;
        };
        Relationships: [
          {
            foreignKeyName: "assignments_asset_id_fkey";
            columns: ["asset_id"];
            isOneToOne: false;
            referencedRelation: "assets";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "assignments_employee_id_fkey";
            columns: ["employee_id"];
            isOneToOne: false;
            referencedRelation: "employees";
            referencedColumns: ["id"];
          },
        ];
      };
    };
    Views: Record<never, never>;
    Functions: Record<never, never>;
    Enums: {
      employee_status: "active" | "offboarded";
      asset_class: "employee_asset" | "infrastructure";
      asset_status:
        | "in_stock"
        | "assigned"
        | "active_infra"
        | "in_repair"
        | "retired";
    };
    CompositeTypes: Record<never, never>;
  };
};

export type Employee = Database["public"]["Tables"]["employees"]["Row"];
export type EmployeeInsert =
  Database["public"]["Tables"]["employees"]["Insert"];
export type EmployeeUpdate =
  Database["public"]["Tables"]["employees"]["Update"];

export type Asset = Database["public"]["Tables"]["assets"]["Row"];
export type AssetInsert = Database["public"]["Tables"]["assets"]["Insert"];
export type AssetUpdate = Database["public"]["Tables"]["assets"]["Update"];

export type Assignment =
  Database["public"]["Tables"]["assignments"]["Row"];
export type AssignmentInsert =
  Database["public"]["Tables"]["assignments"]["Insert"];
export type AssignmentUpdate =
  Database["public"]["Tables"]["assignments"]["Update"];

export type EmployeeStatus =
  Database["public"]["Enums"]["employee_status"];
export type AssetClass = Database["public"]["Enums"]["asset_class"];
export type AssetStatus = Database["public"]["Enums"]["asset_status"];
