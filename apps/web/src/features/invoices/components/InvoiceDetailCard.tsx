/**
 * Printable Clinical Invoice Details View Card
 *
 * Renders an official medical receipt / billing document:
 * - Hospital header logo (adapts to light/dark branding).
 * - Due status badge countdown alert.
 * - Invoice metadata block (Invoice number, Issue date, Due date, PO reference).
 * - Provider hospital billing information and patient recipient details.
 * - Tabular line items breakdown with unit costs, quantities, and totals.
 * - Financial summary: Subtotal, applied discount, taxes, and final payable amount.
 * - Authorized doctor signature graphic and bank remittance guidelines.
 * - Print and PDF download action triggers.
 *
 * @module features/invoices/components/InvoiceDetailCard
 */

import React from "react";
import { Printer, Download } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";

import logo from "@/assets/img/logo.svg";
import logoWhite from "@/assets/img/logo-white.svg";
import signatureImg from "@/assets/img/icons/signature-img.svg";

export interface InvoiceDetailCardProps {
  onPrint?: () => void;
  onDownload?: () => void;
}

/**
 * InvoiceDetailCard Component
 *
 * Printable and exportable invoice detail sheet matching Preclinic enterprise standards.
 */
export const InvoiceDetailCard: React.FC<InvoiceDetailCardProps> = ({
  onPrint,
  onDownload,
}) => {
  return (
    <Card className="pt-2! border-slate-200 dark:border-slate-800 shadow-xs bg-white dark:bg-slate-900 rounded-sm">
      <CardContent className="p-2 md:p-4">
        {/* Header Logo & Status */}
        <div className="flex items-center justify-between border-b border-slate-200 dark:border-slate-800 pb-2 mb-4">
          <div className="invoice-logo">
            <img src={logo} className="dark:hidden h-8" alt="logo" />
            <img src={logoWhite} className="hidden dark:block h-8" alt="logo" />
          </div>
          <Badge className="bg-red-500 hover:bg-red-600 text-white border-0 py-1 px-2.5 rounded-sm text-xs font-normal shadow-none">
            Due in 8 days
          </Badge>
        </div>

        {/* Invoice Info Grid */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 pb-4 border-b border-slate-200 dark:border-slate-800 mb-5">
          <div>
            <h5 className="mb-2 text-base font-bold text-slate-900 dark:text-white">
              Invoice Details
            </h5>
            <p className="text-slate-600 dark:text-slate-400 mb-1 text-sm">
              Invoice Number :{" "}
              <span className="text-slate-900 dark:text-white font-medium">
                INV0025
              </span>
            </p>
            <p className="text-slate-600 dark:text-slate-400 mb-1 text-sm">
              Issued On :{" "}
              <span className="text-slate-900 dark:text-white font-medium">
                25 Jan 2025
              </span>
            </p>
            <p className="text-slate-600 dark:text-slate-400 mb-1 text-sm">
              Due Date :{" "}
              <span className="text-slate-900 dark:text-white font-medium">
                31 Jan 2025
              </span>
            </p>
            <p className="text-slate-600 dark:text-slate-400 mb-0 text-sm">
              Recurring Invoice :{" "}
              <span className="text-slate-900 dark:text-white font-medium">
                Monthly
              </span>
            </p>
          </div>

          <div>
            <h5 className="mb-2 text-base font-bold text-slate-900 dark:text-white">
              Invoice Form
            </h5>
            <p className="text-slate-900 dark:text-white font-medium mb-1 text-sm">
              Andrew Fletcher
            </p>
            <p className="text-slate-600 dark:text-slate-400 mb-1 pr-5 text-sm leading-relaxed">
              5754 Airport Rd <br />
              Coosada, AL, 36020 <br />
              United States
            </p>
          </div>

          <div className="md:text-right">
            <h5 className="mb-2 text-base font-bold text-slate-900 dark:text-white">
              Invoice To
            </h5>
            <p className="text-slate-900 dark:text-white font-medium mb-1 text-sm">
              Andrew Fletcher
            </p>
            <p className="text-slate-600 dark:text-slate-400 m-0 md:pl-10 text-sm leading-relaxed md:ml-auto">
              299 Star Trek Drive, Florida, 3240, <br />
              United States
            </p>
          </div>
        </div>

        {/* Product / Service Items Table */}
        <div className="mb-5">
          <h6 className="mb-3 text-base font-bold text-slate-900 dark:text-white">
            Products/Service Items
          </h6>
          <div className="border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm whitespace-nowrap">
                <thead className="bg-slate-50 dark:bg-slate-900/50 text-slate-700 dark:text-slate-300">
                  <tr>
                    <th className="px-4 py-3 font-semibold border-b border-slate-200 dark:border-slate-800">
                      #
                    </th>
                    <th className="px-4 py-3 font-semibold border-b border-slate-200 dark:border-slate-800">
                      Product/Item
                    </th>
                    <th className="px-4 py-3 font-semibold border-b border-slate-200 dark:border-slate-800">
                      Description
                    </th>
                    <th className="px-4 py-3 font-semibold border-b border-slate-200 dark:border-slate-800">
                      Unit Cost
                    </th>
                    <th className="px-4 py-3 font-semibold border-b border-slate-200 dark:border-slate-800">
                      Quantity
                    </th>
                    <th className="px-4 py-3 font-semibold border-b border-slate-200 dark:border-slate-800">
                      Amount
                    </th>
                  </tr>
                </thead>
                <tbody className="text-slate-700 dark:text-slate-300">
                  <tr className="border-b border-slate-200 dark:border-slate-800">
                    <td className="px-4 py-3">1</td>
                    <td className="px-4 py-3">Full body checkup</td>
                    <td className="px-4 py-3">
                      Complete health screening covering all major systems
                    </td>
                    <td className="px-4 py-3">$400</td>
                    <td className="px-4 py-3">1</td>
                    <td className="px-4 py-3">$400</td>
                  </tr>
                  <tr>
                    <td className="px-4 py-3">2</td>
                    <td className="px-4 py-3">Blood Test</td>
                    <td className="px-4 py-3">
                      Routine blood analysis to assess overall health status
                    </td>
                    <td className="px-4 py-3">$250</td>
                    <td className="px-4 py-3">1</td>
                    <td className="px-4 py-3">$250</td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>
        </div>

        {/* Bank Details & Summary Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 pb-4 mb-4 border-b border-slate-200 dark:border-slate-800">
          <div>
            <h6 className="mb-2 text-base font-bold text-slate-900 dark:text-white">
              Bank Details
            </h6>
            <p className="text-slate-600 dark:text-slate-400 mb-1 text-sm">
              Bank Name :{" "}
              <span className="text-slate-900 dark:text-white font-medium">
                ABC Bank
              </span>
            </p>
            <p className="text-slate-600 dark:text-slate-400 mb-1 text-sm">
              Account Number :{" "}
              <span className="text-slate-900 dark:text-white font-medium">
                782459739212
              </span>
            </p>
            <p className="text-slate-600 dark:text-slate-400 mb-1 text-sm">
              IFSC Code :{" "}
              <span className="text-slate-900 dark:text-white font-medium">
                ABC0001345
              </span>
            </p>
            <p className="text-slate-600 dark:text-slate-400 mb-1 text-sm">
              Payment Reference :{" "}
              <span className="text-slate-900 dark:text-white font-medium">
                INV-20250220-001
              </span>
            </p>
          </div>

          <div>
            <div className="flex items-center justify-between mb-2">
              <h6 className="text-sm font-medium text-slate-600 dark:text-slate-400 m-0">
                Amount
              </h6>
              <h6 className="text-sm font-semibold text-slate-900 dark:text-white m-0">
                $650
              </h6>
            </div>
            <div className="flex items-center justify-between mb-2">
              <h6 className="text-sm font-medium text-slate-600 dark:text-slate-400 m-0">
                CGST (9%)
              </h6>
              <h6 className="text-sm font-semibold text-slate-900 dark:text-white m-0">
                $18
              </h6>
            </div>
            <div className="flex items-center justify-between mb-2">
              <h6 className="text-sm font-medium text-slate-600 dark:text-slate-400 m-0">
                SGST (9%)
              </h6>
              <h6 className="text-sm font-semibold text-slate-900 dark:text-white m-0">
                $18
              </h6>
            </div>
            <div className="flex items-center justify-between border-b border-slate-200 dark:border-slate-800 pb-3 mb-3">
              <h6 className="text-sm font-medium text-slate-600 dark:text-slate-400 m-0">
                Discount
              </h6>
              <h6 className="text-sm font-semibold text-red-500 m-0">
                -$36
              </h6>
            </div>
            <div className="flex items-center justify-between mb-2">
              <h6 className="text-lg font-bold text-slate-900 dark:text-white m-0">
                Total (USD)
              </h6>
              <h6 className="text-lg font-bold text-slate-900 dark:text-white m-0">
                $650
              </h6>
            </div>
            <div>
              <h6 className="text-sm text-slate-600 dark:text-slate-400 mb-1">
                Total in words
              </h6>
              <p className="font-semibold text-slate-900 dark:text-white text-sm m-0">
                Dollar Six Hundread Fifty
              </p>
            </div>
          </div>
        </div>

        {/* Terms, Notes & Signature */}
        <div className="pb-4 mb-4 border-b border-slate-200 dark:border-slate-800 flex flex-col md:flex-row items-start justify-between flex-wrap gap-4">
          <div>
            <div className="mb-3">
              <h6 className="mb-1 text-sm font-semibold text-slate-900 dark:text-white">
                Terms and Conditions
              </h6>
              <p className="text-sm text-slate-600 dark:text-slate-400 m-0">
                The Payment must be returned in the same condition.
              </p>
            </div>

            <div>
              <h6 className="mb-1 text-sm font-semibold text-slate-900 dark:text-white">
                Notes
              </h6>
              <p className="text-sm text-slate-600 dark:text-slate-400 m-0">
                All charges are final and include applicable taxes, fees, and additional costs.
              </p>
            </div>
          </div>

          <div>
            <img src={signatureImg} alt="signature" className="img-fluid mb-2" />
            <h6 className="text-sm font-semibold text-slate-900 dark:text-white mb-0.5">
              Ted M. Davis
            </h6>
            <p className="text-xs text-slate-500 dark:text-slate-400 m-0 font-normal">
              Manager
            </p>
          </div>
        </div>

        {/* Action Buttons */}
        <div className="text-center flex items-center justify-center pt-2">
          <Button
            size="sm"
            variant="outline"
            className="mr-2 flex items-center gap-1.5 px-4 text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-800 font-medium"
            onClick={onPrint}
          >
            <Printer className="w-4 h-4" />
            Print
          </Button>
          <Button
            size="sm"
            className="p-2! bg-primary hover:bg-primary-hover text-white"
            onClick={onDownload}
          >
            <Download className="w-4 h-4" />
            Download
          </Button>
        </div>
      </CardContent>
    </Card>
  );
};
