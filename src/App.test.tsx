import { render, screen, fireEvent, act } from '@testing-library/react';
import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { App } from './App';

describe('KAYA Fine Jewellery Flagship Storefront', () => {
  beforeEach(() => {
    window.localStorage.clear();
    window.location.hash = '';
    vi.useFakeTimers();
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it('renders luxury flagship copy with dynamic INR/USD shipping thresholds and zero demo copy', () => {
    const { container } = render(<App />);

    expect(container.textContent).not.toMatch(/\bdemo\b/i);
    expect(container.textContent).not.toMatch(/atelier/i);
    expect(container.textContent).not.toMatch(/interactive preview/i);
    expect(container.textContent).not.toMatch(/tap to preview/i);

    expect(
      screen.getByText(/Complimentary Insured Express Delivery on Orders Above ₹5,000/i),
    ).toBeInTheDocument();
    expect(
      screen.getByRole('heading', { name: /Sculpted in solid gold\. Made to stay\./i }),
    ).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Explore the Collection' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'The Craft' })).toBeInTheDocument();
    expect(screen.getByText('Site by Slovik Studios')).toBeInTheDocument();

    // Switch to USD -> updates announcement threshold to $75
    fireEvent.click(screen.getByRole('button', { name: '$ USD' }));
    expect(
      screen.getByText(/Complimentary Insured Express Delivery on Orders Above \$75/i),
    ).toBeInTheDocument();
  });

  it('updates catalog card images when finish swatches are clicked and carries finish into full Product Detail View', () => {
    render(<App />);

    const cardImg = screen.getByAltText('Aurelia Solitaire Ring in 18K Yellow Gold');
    expect(cardImg).toHaveAttribute('src', '/images/ring-aurelia-yellow.jpg');

    // Switch card swatch to Rose Gold -> real image switches immediately
    fireEvent.click(screen.getByRole('button', { name: 'Aurelia Solitaire Ring 18K Rose Gold' }));
    expect(
      screen.getByAltText('Aurelia Solitaire Ring in 18K Rose Gold'),
    ).toHaveAttribute('src', '/images/ring-aurelia-rose.jpg');

    // Switch card swatch to Sterling Silver -> real image switches immediately
    fireEvent.click(
      screen.getByRole('button', { name: 'Aurelia Solitaire Ring 925 Sterling Silver' }),
    );
    expect(
      screen.getByAltText('Aurelia Solitaire Ring in 925 Sterling Silver'),
    ).toHaveAttribute('src', '/images/ring-aurelia-silver.jpg');

    // Click card to open full-page Product Detail View with Sterling Silver selected
    fireEvent.click(
      screen.getByRole('button', {
        name: /View Aurelia Solitaire Ring in 925 Sterling Silver/i,
      }),
    );

    expect(
      screen.getByRole('heading', { name: 'Aurelia Solitaire Ring', level: 1 }),
    ).toBeInTheDocument();
    expect(
      screen.getByAltText('Aurelia Solitaire Ring in 925 Sterling Silver — Studio View'),
    ).toHaveAttribute('src', '/images/ring-aurelia-silver.jpg');

    // KAYA Craftsmanship section present below buy box
    expect(screen.getByRole('heading', { name: 'KAYA Craftsmanship' })).toBeInTheDocument();
    expect(screen.getByText(/Rhodium-plated 925 Hallmarked Sterling Silver/i)).toBeInTheDocument();

    // True-Scale Band Visualizer updates dynamically with ring size
    const size10 = screen.getByRole('radio', { name: /Size 10/i });
    const size18 = screen.getByRole('radio', { name: /Size 18/i });
    const size16 = screen.getByRole('radio', { name: /Size 16, Waitlist \/ Sold Out/i });
    expect(size16).toBeDisabled();

    fireEvent.click(size10);
    expect(screen.getAllByText('15.7 mm').length).toBeGreaterThanOrEqual(2);

    fireEvent.click(size18);
    expect(screen.getAllByText('18.5 mm').length).toBeGreaterThanOrEqual(2);
  });

  it('supports real account creation, sign in validation, wishlist saving, and localStorage persistence', () => {
    render(<App />);

    // Save Aurelia Solitaire Ring to wishlist from catalog
    fireEvent.click(
      screen.getByRole('button', { name: /Save Aurelia Solitaire Ring to wishlist/i }),
    );
    expect(screen.getByTestId('wishlist-badge')).toHaveTextContent('1');

    // Open Account view -> fields strictly blank on load
    fireEvent.click(screen.getByRole('button', { name: 'Account sign in' }));
    expect(screen.getByLabelText('Email Address')).toHaveValue('');
    expect(screen.getByLabelText('Password')).toHaveValue('');

    // Switch to Create Account -> blank fields
    fireEvent.click(screen.getByRole('tab', { name: 'Create Account' }));
    expect(screen.getByLabelText('Full Name')).toHaveValue('');
    expect(screen.getByLabelText('Phone Number')).toHaveValue('');

    fireEvent.change(screen.getByLabelText('Full Name'), {
      target: { value: 'Kavya Rao' },
    });
    fireEvent.change(screen.getByLabelText('Email Address'), {
      target: { value: 'kavya@example.com' },
    });
    fireEvent.change(screen.getByLabelText('Phone Number'), {
      target: { value: '+91 98111 22334' },
    });
    fireEvent.change(screen.getByLabelText('Password'), {
      target: { value: 'Atelier2026' },
    });

    fireEvent.click(screen.getByRole('button', { name: 'Create Member Account' }));
    expect(screen.getByRole('heading', { name: /Welcome, Kavya Rao/i })).toBeInTheDocument();

    // Check Wishlist tab inside member dashboard
    fireEvent.click(screen.getByRole('button', { name: /Wishlist \(1\)/i }));
    expect(screen.getByText('Aurelia Solitaire Ring')).toBeInTheDocument();

    // Sign out -> Sign back in with validation check
    fireEvent.click(screen.getByRole('button', { name: 'Sign Out' }));
    fireEvent.change(screen.getByLabelText('Email Address'), {
      target: { value: 'kavya@example.com' },
    });
    fireEvent.change(screen.getByLabelText('Password'), {
      target: { value: 'wrongpass' },
    });
    fireEvent.click(screen.getByRole('button', { name: 'Sign In' }));
    expect(screen.getByText(/Incorrect password/i)).toBeInTheDocument();

    fireEvent.change(screen.getByLabelText('Password'), {
      target: { value: 'Atelier2026' },
    });
    fireEvent.click(screen.getByRole('button', { name: 'Sign In' }));
    expect(screen.getByRole('heading', { name: /Welcome, Kavya Rao/i })).toBeInTheDocument();
  });

  it('enforces completely blank checkout fields, validates card formatting/promo KAYA10, and records Order History', () => {
    render(<App />);

    // First sign up a member so we verify Order History captures the order cleanly
    fireEvent.click(screen.getByRole('button', { name: 'Account sign in' }));
    fireEvent.click(screen.getByRole('tab', { name: 'Create Account' }));
    fireEvent.change(screen.getByLabelText('Full Name'), { target: { value: 'Meera Kapoor' } });
    fireEvent.change(screen.getByLabelText('Email Address'), {
      target: { value: 'meera@example.com' },
    });
    fireEvent.change(screen.getByLabelText('Phone Number'), {
      target: { value: '+91 98222 44556' },
    });
    fireEvent.change(screen.getByLabelText('Password'), { target: { value: 'GoldMember1' } });
    fireEvent.click(screen.getByRole('button', { name: 'Create Member Account' }));
    fireEvent.click(screen.getByRole('button', { name: 'Back to Collection' }));

    // Select Noor Emerald Signet in 18K Rose Gold and Size 12
    fireEvent.click(screen.getByRole('button', { name: 'Noor Emerald Signet 18K Rose Gold' }));
    fireEvent.click(
      screen.getByRole('button', { name: /View Noor Emerald Signet in 18K Rose Gold/i }),
    );
    fireEvent.click(screen.getByRole('radio', { name: /Size 12/i }));
    fireEvent.click(screen.getByRole('button', { name: /Add to Bag — ₹8,900/i }));

    act(() => {
      vi.advanceTimersByTime(450);
    });

    fireEvent.click(screen.getByRole('button', { name: /Proceed to Checkout/i }));

    // CRITICAL: Verify EVERY checkout input starts completely empty
    expect(screen.getByLabelText('Email Address')).toHaveValue('');
    expect(screen.getByLabelText('Phone Number (Dispatch Alerts)')).toHaveValue('');
    expect(screen.getByLabelText('First Name')).toHaveValue('');
    expect(screen.getByLabelText('Last Name')).toHaveValue('');
    expect(screen.getByLabelText('Street Address')).toHaveValue('');
    expect(screen.getByLabelText('City')).toHaveValue('');
    expect(screen.getByLabelText('State / Region')).toHaveValue('');
    expect(screen.getByLabelText('Postal / PIN Code')).toHaveValue('');
    expect(screen.getByLabelText('Country')).toHaveValue('');
    expect(screen.getByLabelText('Card Number')).toHaveValue('');
    expect(screen.getByLabelText('Name on Card')).toHaveValue('');
    expect(screen.getByLabelText('Expiry (MM / YY)')).toHaveValue('');
    expect(screen.getByLabelText('CVV')).toHaveValue('');

    // Submitting blank form shows inline validation errors
    fireEvent.click(screen.getByRole('button', { name: /Pay Now — ₹8,900/i }));
    expect(screen.getByText('Enter a valid email address.')).toBeInTheDocument();
    expect(screen.getByText('Enter your card number.')).toBeInTheDocument();

    // Apply promo code KAYA10 -> 10% off ₹8,900 = ₹890 off -> ₹8,010
    const promoInputs = screen.getAllByLabelText('Promo code');
    fireEvent.change(promoInputs[promoInputs.length - 1], { target: { value: 'KAYA10' } });
    const applyBtns = screen.getAllByRole('button', { name: 'Apply' });
    fireEvent.click(applyBtns[applyBtns.length - 1]);

    expect(screen.getByRole('button', { name: /Pay Now — ₹8,010/i })).toBeInTheDocument();

    // Fill checkout inputs
    fireEvent.change(screen.getByLabelText('Email Address'), {
      target: { value: 'meera@example.com' },
    });
    fireEvent.change(screen.getByLabelText('Phone Number (Dispatch Alerts)'), {
      target: { value: '+91 98222 44556' },
    });
    fireEvent.change(screen.getByLabelText('First Name'), { target: { value: 'Meera' } });
    fireEvent.change(screen.getByLabelText('Last Name'), { target: { value: 'Kapoor' } });
    fireEvent.change(screen.getByLabelText('Street Address'), {
      target: { value: '18 Altamount Road' },
    });
    fireEvent.change(screen.getByLabelText('City'), { target: { value: 'Mumbai' } });
    fireEvent.change(screen.getByLabelText('State / Region'), {
      target: { value: 'Maharashtra' },
    });
    fireEvent.change(screen.getByLabelText('Postal / PIN Code'), { target: { value: '400026' } });
    fireEvent.change(screen.getByLabelText('Country'), { target: { value: 'India' } });

    // Card number formatting + network detection (Mastercard 5412...)
    fireEvent.change(screen.getByLabelText('Card Number'), {
      target: { value: '5412345678904821' },
    });
    expect(screen.getByLabelText('Card Number')).toHaveValue('5412 3456 7890 4821');
    expect(screen.getByTestId('card-network-badge')).toHaveTextContent('Mastercard');

    fireEvent.change(screen.getByLabelText('Name on Card'), {
      target: { value: 'Meera Kapoor' },
    });
    fireEvent.change(screen.getByLabelText('Expiry (MM / YY)'), {
      target: { value: '1229' },
    });
    expect(screen.getByLabelText('Expiry (MM / YY)')).toHaveValue('12 / 29');
    fireEvent.change(screen.getByLabelText('CVV'), { target: { value: '842' } });

    fireEvent.click(screen.getByRole('button', { name: /Pay Now — ₹8,010/i }));

    act(() => {
      vi.advanceTimersByTime(950);
    });

    // Editorial Order Confirmation View (no loud WhatsApp chat card)
    expect(screen.getByRole('heading', { name: 'Thank you, Meera' })).toBeInTheDocument();
    expect(screen.getByText(/Mastercard ending in 4821/i)).toBeInTheDocument();
    expect(screen.getByText(/A confirmation receipt and live WhatsApp dispatch alerts have been queued/i)).toBeInTheDocument();
    expect(screen.queryByText('WhatsApp Order Confirmation Preview')).not.toBeInTheDocument();

    // Collapsed dispatch receipt expands when clicked
    fireEvent.click(screen.getByRole('button', { name: /Preview dispatch receipt/i }));
    expect(screen.getByText(/KAYA Fine Jewellery · Dispatch Notice #KY-8492/i)).toBeInTheDocument();

    // Navigate to Member Order History -> verify persisted order appears with Rose Gold thumbnail
    fireEvent.click(screen.getByRole('button', { name: 'View Order History' }));
    fireEvent.click(screen.getByRole('button', { name: /Order History \(1\)/i }));
    expect(screen.getByText('Order #KY-8492')).toBeInTheDocument();
    expect(
      screen.getByAltText('Noor Emerald Signet in 18K Rose Gold'),
    ).toHaveAttribute('src', '/images/ring-noor-rose.jpg');
  });
});
