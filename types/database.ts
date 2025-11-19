export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[]

export interface Database {
  public: {
    Tables: {
      companies: {
        Row: {
          id: string
          user_id: string
          company_name: string
          postal_code: string | null
          address: string | null
          phone: string | null
          email: string | null
          logo_url: string | null
          bank_name: string | null
          bank_branch: string | null
          bank_account_type: string | null
          bank_account_number: string | null
          bank_account_holder: string | null
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          user_id: string
          company_name: string
          postal_code?: string | null
          address?: string | null
          phone?: string | null
          email?: string | null
          logo_url?: string | null
          bank_name?: string | null
          bank_branch?: string | null
          bank_account_type?: string | null
          bank_account_number?: string | null
          bank_account_holder?: string | null
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          user_id?: string
          company_name?: string
          postal_code?: string | null
          address?: string | null
          phone?: string | null
          email?: string | null
          logo_url?: string | null
          bank_name?: string | null
          bank_branch?: string | null
          bank_account_type?: string | null
          bank_account_number?: string | null
          bank_account_holder?: string | null
          created_at?: string
          updated_at?: string
        }
      }
      clients: {
        Row: {
          id: string
          user_id: string
          client_name: string
          contact_person: string | null
          postal_code: string | null
          address: string | null
          phone: string | null
          email: string | null
          notes: string | null
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          user_id: string
          client_name: string
          contact_person?: string | null
          postal_code?: string | null
          address?: string | null
          phone?: string | null
          email?: string | null
          notes?: string | null
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          user_id?: string
          client_name?: string
          contact_person?: string | null
          postal_code?: string | null
          address?: string | null
          phone?: string | null
          email?: string | null
          notes?: string | null
          created_at?: string
          updated_at?: string
        }
      }
      quotes: {
        Row: {
          id: string
          user_id: string
          client_id: string
          quote_number: string
          quote_date: string
          expiry_date: string | null
          subject: string
          status: 'draft' | 'sent'
          subtotal: number
          tax_amount: number
          total_amount: number
          notes: string | null
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          user_id: string
          client_id: string
          quote_number: string
          quote_date: string
          expiry_date?: string | null
          subject: string
          status?: 'draft' | 'sent'
          subtotal?: number
          tax_amount?: number
          total_amount?: number
          notes?: string | null
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          user_id?: string
          client_id?: string
          quote_number?: string
          quote_date?: string
          expiry_date?: string | null
          subject?: string
          status?: 'draft' | 'sent'
          subtotal?: number
          tax_amount?: number
          total_amount?: number
          notes?: string | null
          created_at?: string
          updated_at?: string
        }
      }
      quote_items: {
        Row: {
          id: string
          quote_id: string
          line_number: number
          item_name: string
          quantity: number
          unit_price: number
          tax_rate: number
          amount: number
        }
        Insert: {
          id?: string
          quote_id: string
          line_number: number
          item_name: string
          quantity: number
          unit_price: number
          tax_rate?: number
          amount: number
        }
        Update: {
          id?: string
          quote_id?: string
          line_number?: number
          item_name?: string
          quantity?: number
          unit_price?: number
          tax_rate?: number
          amount?: number
        }
      }
      invoices: {
        Row: {
          id: string
          user_id: string
          client_id: string
          quote_id: string | null
          invoice_number: string
          invoice_date: string
          due_date: string
          subject: string
          status: 'draft' | 'sent' | 'paid'
          subtotal: number
          tax_amount: number
          total_amount: number
          notes: string | null
          payment_date: string | null
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          user_id: string
          client_id: string
          quote_id?: string | null
          invoice_number: string
          invoice_date: string
          due_date: string
          subject: string
          status?: 'draft' | 'sent' | 'paid'
          subtotal?: number
          tax_amount?: number
          total_amount?: number
          notes?: string | null
          payment_date?: string | null
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          user_id?: string
          client_id?: string
          quote_id?: string | null
          invoice_number?: string
          invoice_date?: string
          due_date?: string
          subject?: string
          status?: 'draft' | 'sent' | 'paid'
          subtotal?: number
          tax_amount?: number
          total_amount?: number
          notes?: string | null
          payment_date?: string | null
          created_at?: string
          updated_at?: string
        }
      }
      invoice_items: {
        Row: {
          id: string
          invoice_id: string
          line_number: number
          item_name: string
          quantity: number
          unit_price: number
          tax_rate: number
          amount: number
        }
        Insert: {
          id?: string
          invoice_id: string
          line_number: number
          item_name: string
          quantity: number
          unit_price: number
          tax_rate?: number
          amount: number
        }
        Update: {
          id?: string
          invoice_id?: string
          line_number?: number
          item_name?: string
          quantity?: number
          unit_price?: number
          tax_rate?: number
          amount?: number
        }
      }
    }
    Views: {}
    Functions: {
      generate_quote_number: {
        Args: {
          p_user_id: string
        }
        Returns: string
      }
      generate_invoice_number: {
        Args: {
          p_user_id: string
        }
        Returns: string
      }
    }
    Enums: {}
  }
}
