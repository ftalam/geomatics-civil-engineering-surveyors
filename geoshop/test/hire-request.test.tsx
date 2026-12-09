import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import HireRequestDialog from "../components/HireRequestDialog";

const { invoke } = vi.hoisted(() => ({ invoke: vi.fn() }));

vi.mock("@geoshop/lib/supabaseClient", () => ({
  supabase: { functions: { invoke } },
}));

describe("GeoShop hire request", () => {
  afterEach(() => {
    vi.clearAllMocks();
  });

  it("sends selected equipment and contact details to the hire request function", async () => {
    invoke.mockResolvedValue({ data: { message: "Hire request sent." }, error: null });
    const onOpenChange = vi.fn();

    render(
      <HireRequestDialog
        open
        onOpenChange={onOpenChange}
        products={[
          { id: "gnss", name: "GNSS Receiver", category: "GNSS" },
          { id: "station", name: "Total Station", category: "Surveying" },
        ]}
      />,
    );

    fireEvent.click(screen.getByRole("checkbox", { name: /GNSS Receiver/ }));
    fireEvent.change(screen.getByLabelText("Your name"), {
      target: { value: "Amina Surveyor" },
    });
    fireEvent.change(screen.getByLabelText("Email address"), {
      target: { value: "amina@example.com" },
    });
    fireEvent.change(screen.getByLabelText("Phone number"), {
      target: { value: "+254712345678" },
    });
    fireEvent.change(screen.getByLabelText("Additional message"), {
      target: { value: "Needed next week in Ruiru." },
    });
    fireEvent.click(screen.getByRole("button", { name: "Send hire request" }));

    await waitFor(() => expect(invoke).toHaveBeenCalledOnce());
    expect(invoke).toHaveBeenCalledWith("hire-request", {
      body: {
        name: "Amina Surveyor",
        email: "amina@example.com",
        phone: "+254712345678",
        message: "Needed next week in Ruiru.",
        equipment: ["GNSS Receiver"],
      },
    });
    expect(onOpenChange).toHaveBeenCalledWith(false);
  });

  it("requires at least one equipment item", async () => {
    const onOpenChange = vi.fn();
    render(
      <HireRequestDialog
        open
        onOpenChange={onOpenChange}
        products={[{ id: "gnss", name: "GNSS Receiver" }]}
      />,
    );

    fireEvent.change(screen.getByLabelText("Your name"), {
      target: { value: "Amina Surveyor" },
    });
    fireEvent.change(screen.getByLabelText("Email address"), {
      target: { value: "amina@example.com" },
    });
    fireEvent.change(screen.getByLabelText("Phone number"), {
      target: { value: "+254712345678" },
    });
    fireEvent.click(screen.getByRole("button", { name: "Send hire request" }));

    expect(await screen.findByRole("alert")).toHaveTextContent(
      "Select at least one piece of equipment.",
    );
    expect(invoke).not.toHaveBeenCalled();
  });
});
