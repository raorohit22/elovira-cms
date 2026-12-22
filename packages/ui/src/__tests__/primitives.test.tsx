import { renderToStaticMarkup } from "react-dom/server";
import { readFileSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
  Alert,
  AlertDescription,
  AlertTitle,
  Avatar,
  AvatarFallback,
  AvatarGroup,
  AvatarGroupCount,
  Badge,
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
  Button,
  buttonVariants,
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
  Checkbox,
  ConfirmDialog,
  EmptyState,
  FormField,
  FormGrid,
  FormSection,
  StickyFormFooter,
  Input,
  Label,
  LoadingState,
  Modal,
  getModalContentClasses,
  Pagination,
  PaginationContent,
  PaginationItem,
  PaginationLink,
  PaginationNext,
  PaginationPrevious,
  Progress,
  RadioGroup,
  RadioGroupItem,
  Separator,
  Skeleton,
  Spinner,
  Switch,
  toast,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
  Textarea,
} from "../index";

describe("@elovira/ui shared primitives & composed components", () => {
  it("renders Button variants, disabled states, Slot composition, and tailwind overrides", () => {
    const html = renderToStaticMarkup(
      <Button variant="destructive" size="sm" disabled className="px-8">
        Delete
      </Button>
    );
    expect(html).toContain('data-slot="button"');
    expect(html).toContain('data-variant="destructive"');
    expect(html).toContain('data-size="sm"');
    expect(html).toContain("disabled");
    expect(html).toContain("px-8");
    expect(html).not.toContain("px-3");

    const linkHtml = renderToStaticMarkup(
      <Button asChild variant="outline">
        <a href="/patients">Patients</a>
      </Button>
    );
    expect(linkHtml).toContain("<a ");
    expect(linkHtml).toContain('data-slot="button"');
    expect(buttonVariants({ variant: "default", size: "icon" })).toContain(
      "size-[var(--density-control-h,2rem)]"
    );
  });

  it("renders form primitives with semantic invalid & disabled attributes", () => {
    const html = renderToStaticMarkup(
      <div>
        <Label htmlFor="mrn">MRN</Label>
        <Input id="mrn" aria-invalid="true" placeholder="Enter MRN" disabled />
        <Textarea aria-invalid="true" rows={3} defaultValue="Clinical notes" />
        <Checkbox checked aria-label="Consent" />
        <Switch checked size="sm" aria-label="Alerts" />
      </div>
    );
    expect(html).toContain('data-slot="label"');
    expect(html).toContain('data-slot="input"');
    expect(html).toContain('aria-invalid="true"');
    expect(html).toContain("disabled");
    expect(html).toContain('data-slot="textarea"');
    expect(html).toContain('data-slot="checkbox"');
    expect(html).toContain('data-state="checked"');
    expect(html).toContain('data-slot="switch"');
    expect(html).toContain('data-size="sm"');
  });

  it("renders Card, Alert, Badge, Avatar, and Progress with semantic attributes", () => {
    const html = renderToStaticMarkup(
      <Card>
        <CardHeader>
          <CardTitle>Summary</CardTitle>
          <CardDescription>Daily intake</CardDescription>
        </CardHeader>
        <CardContent>
          <Alert variant="destructive">
            <AlertTitle>Warning</AlertTitle>
            <AlertDescription>Check dosage</AlertDescription>
          </Alert>
          <Badge variant="success">Verified</Badge>
          <Progress value={65} />
          <AvatarGroup>
            <Avatar size="sm">
              <AvatarFallback>JD</AvatarFallback>
            </Avatar>
            <AvatarGroupCount>+2</AvatarGroupCount>
          </AvatarGroup>
        </CardContent>
        <CardFooter>Footer</CardFooter>
      </Card>
    );
    expect(html).toContain('role="alert"');
    expect(html).toContain('data-slot="card-footer"');
    expect(html).toContain('data-variant="success"');
    expect(html).toContain('data-slot="progress-indicator"');
    expect(html).toContain('data-slot="avatar-group-count"');
  });

  it("renders accessible Table, Breadcrumb, Pagination, Tabs, Accordion, and closed Modal", () => {
    const html = renderToStaticMarkup(
      <div>
        <Breadcrumb>
          <BreadcrumbList>
            <BreadcrumbItem>
              <BreadcrumbLink href="/">Home</BreadcrumbLink>
            </BreadcrumbItem>
            <BreadcrumbSeparator />
            <BreadcrumbItem>
              <BreadcrumbPage>Billing</BreadcrumbPage>
            </BreadcrumbItem>
          </BreadcrumbList>
        </Breadcrumb>
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Patient</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            <TableRow>
              <TableCell>Alice</TableCell>
            </TableRow>
          </TableBody>
        </Table>
        <Pagination>
          <PaginationContent>
            <PaginationItem>
              <PaginationPrevious href="#prev" />
            </PaginationItem>
            <PaginationItem>
              <PaginationLink href="#1" isActive>
                1
              </PaginationLink>
            </PaginationItem>
            <PaginationItem>
              <PaginationNext href="#next" />
            </PaginationItem>
          </PaginationContent>
        </Pagination>
        <Tabs defaultValue="tab1">
          <TabsList variant="line">
            <TabsTrigger value="tab1">Overview</TabsTrigger>
          </TabsList>
          <TabsContent value="tab1">Content</TabsContent>
        </Tabs>
        <Accordion type="single" collapsible>
          <AccordionItem value="item-1">
            <AccordionTrigger>Section</AccordionTrigger>
            <AccordionContent>Details</AccordionContent>
          </AccordionItem>
        </Accordion>
        <Modal isOpen={false} onClose={() => {}} title="Hidden">
          Hidden Body
        </Modal>
      </div>
    );

    expect(html).toContain('aria-label="breadcrumb"');
    expect(html).toContain('aria-current="page"');
    expect(html).toContain('aria-label="pagination"');
    expect(html).toContain('data-slot="table"');
    expect(html).toContain('data-variant="line"');
    expect(html).toContain('data-slot="accordion"');
    expect(html).not.toContain("Hidden Body");
  });

  it("renders Separator, Skeleton, RadioGroup, Spinner, EmptyState, FormField, Button loading & ConfirmDialog", () => {
    const html = renderToStaticMarkup(
      <div>
        <Separator />
        <Skeleton className="h-6 w-24" />
        <Spinner size="md" label="Loading patient chart" />
        <LoadingState label="Loading lab results" />
        <EmptyState title="No encounters" description="Adjust filter range" />
        <FormField label="Patient MRN" htmlFor="mrn-field" required error="Required">
          <Input id="mrn-field" aria-invalid="true" />
        </FormField>
        <RadioGroup defaultValue="staff">
          <RadioGroupItem value="staff" aria-label="Staff" />
          <RadioGroupItem value="doctor" aria-label="Doctor" />
        </RadioGroup>
        <Button loading>Saving</Button>
        <Progress value={180} />
        <ConfirmDialog isOpen={false} onClose={() => {}} onConfirm={() => {}} title="Archive" />
      </div>
    );

    expect(html).toContain('data-slot="separator"');
    expect(html).toContain('data-slot="skeleton"');
    expect(html).toContain('data-slot="spinner"');
    expect(html).toContain('data-slot="loading-state"');
    expect(html).toContain('data-slot="empty-state"');
    expect(html).toContain('data-slot="form-field"');
    expect(html).toContain('role="alert"');
    expect(html).toContain('data-slot="radio-group"');
    expect(html).toContain('data-slot="radio-group-item"');
    expect(html).toContain('data-loading="true"');
    expect(html).toContain('aria-busy="true"');
    expect(html).toContain('translateX(-0%)');
    expect(html).not.toContain("Archive");
    expect(typeof toast).toBe("function");
  });

  it("resolves Modal size presets and full-screen classes without slide transform conflict", () => {
    const fullClasses = getModalContentClasses("full");
    expect(fullClasses).toContain("inset-0");
    expect(fullClasses).toContain("w-screen");
    expect(fullClasses).toContain("h-dvh");
    expect(fullClasses).toContain("max-w-none");
    expect(fullClasses).not.toContain("animate-modal-slide");
    expect(fullClasses).not.toContain("sm:max-w-[500px]");

    const customOverride = getModalContentClasses("sm", "max-w-3xl");
    expect(customOverride).toContain("max-w-3xl");
    expect(customOverride).not.toContain("max-w-[500px]");
  });

  it("elevates floating portal overlays above centered and full-screen modals (z-[1100]+ > z-[1055])", () => {
    const uiSrcDir = dirname(fileURLToPath(import.meta.url));
    const selectSrc = readFileSync(resolve(uiSrcDir, "../components/select/select.tsx"), "utf8");
    const menuSrc = readFileSync(resolve(uiSrcDir, "../components/dropdown-menu/dropdown-menu.tsx"), "utf8");
    const popoverSrc = readFileSync(resolve(uiSrcDir, "../components/popover/popover.tsx"), "utf8");
    const tooltipSrc = readFileSync(resolve(uiSrcDir, "../components/tooltip/tooltip.tsx"), "utf8");

    expect(selectSrc).toContain("z-[1100]");
    expect(menuSrc).toContain("z-[1100]");
    expect(popoverSrc).toContain("z-[1100]");
    expect(tooltipSrc).toContain("z-[1105]");
  });

  it("binds density CSS tokens across controls, cards, and form layout primitives", () => {
    const html = renderToStaticMarkup(
      <FormSection title="Patient Demographics" description="Core registration fields">
        <FormGrid columns={3}>
          <FormField label="Full Name" orientation="inline" required>
            <Input placeholder="John Doe" />
          </FormField>
        </FormGrid>
        <StickyFormFooter statusText="Unsaved changes">
          <Button size="sm">Save Record</Button>
        </StickyFormFooter>
      </FormSection>
    );

    expect(html).toContain('data-slot="form-section"');
    expect(html).toContain('data-slot="form-grid"');
    expect(html).toContain('data-slot="sticky-form-footer"');
    expect(html).toContain('data-orientation="inline"');
    expect(html).toContain('var(--density-input-h,2rem)');
    expect(html).toContain('var(--density-form-gap,0.75rem)');
    expect(html).toContain('var(--density-control-h-sm,1.75rem)');
  });
});
