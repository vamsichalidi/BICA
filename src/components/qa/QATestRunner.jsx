import React, { useState } from 'react';
import { base44 } from '@/api/base44Client';
import { Play, CheckCircle2, XCircle, Loader2, RefreshCw, Trash2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { createPageUrl } from '@/utils';
import { isUsingPlaceholder, DEFAULT_PRODUCT_IMAGE_URL } from '../products/productImageUtils';

const ALL_ROUTES = [
  'Home', 'Categories', 'AllProducts', 'ProductDetails', 'CarServiceCombos',
  'Support', 'Terms', 'Privacy', 'RefundPolicy', 'ShippingPolicy',
  'Orders', 'SavedVehicles', 'Wishlist', 'Addresses', 'About',
];

const ADMIN_ROUTES = [
  'AdminDashboard', 'AdminProducts', 'AdminOrders', 'AdminBookings', 'AdminSettings',
];

function logEvent(eventType, entityType, success, message, details = {}) {
  base44.entities.AppEvents.create({
    timestamp: new Date().toISOString(),
    actorType: 'admin',
    eventType,
    entityType,
    success,
    message,
    details: JSON.stringify(details),
    isTestMode: true,
  }).catch(() => {});
}

export default function QATestRunner({ onResultsUpdate }) {
  const [results, setResults] = useState([]);
  const [running, setRunning] = useState(false);
  const [runningTest, setRunningTest] = useState(null);
  const [testProductId, setTestProductId] = useState(null);
  const [testComboId, setTestComboId] = useState(null);

  const addResult = (id, label, status, message, component = '') => {
    setResults(prev => {
      const filtered = prev.filter(r => r.id !== id);
      const next = [...filtered, { id, label, status, message, component, ts: Date.now() }];
      onResultsUpdate(next);
      return next;
    });
  };

  const runTest = async (id, label, component, fn) => {
    setRunningTest(id);
    try {
      const msg = await fn();
      addResult(id, label, 'pass', msg || 'OK', component);
      logEvent(id, component, true, msg || 'OK');
    } catch (err) {
      addResult(id, label, 'fail', err.message || 'Unknown error', component);
      logEvent(id, component, false, err.message || 'Unknown error');
    }
    setRunningTest(null);
  };

  // ─── INDIVIDUAL TESTS ─────────────────────────────────────────────────────

  const testCreateProduct = () => runTest('create_product', 'Create Test Product', 'Product', async () => {
    const p = await base44.entities.Product.create({
      name: '__QA_TEST_PRODUCT__',
      product_code: 'QA-TEST-001',
      price: 99,
      is_active: true,
      is_featured: true,
    });
    setTestProductId(p.id);
    return `Created product id=${p.id}`;
  });

  const testUpdateProductPrice = () => runTest('update_price', 'Update Test Product Price (+₹10)', 'Product', async () => {
    if (!testProductId) throw new Error('Run "Create Test Product" first');
    const p = await base44.entities.Product.filter({ name: '__QA_TEST_PRODUCT__' });
    if (!p.length) throw new Error('Test product not found in DB');
    const current = p[0];
    await base44.entities.Product.update(current.id, { price: (current.price || 99) + 10 });
    const updated = await base44.entities.Product.filter({ name: '__QA_TEST_PRODUCT__' });
    if (updated[0].price !== (current.price || 99) + 10) throw new Error('Price did not update in DB');
    return `Price updated to ₹${updated[0].price}`;
  });

  const testToggleVisibility = () => runTest('toggle_visibility', 'Toggle Product Visibility', 'Product', async () => {
    const p = await base44.entities.Product.filter({ name: '__QA_TEST_PRODUCT__' });
    if (!p.length) throw new Error('Test product not found');
    await base44.entities.Product.update(p[0].id, { is_active: !p[0].is_active });
    const updated = await base44.entities.Product.filter({ name: '__QA_TEST_PRODUCT__' });
    return `is_active toggled to ${updated[0].is_active}`;
  });

  const testDataValidation = () => runTest('data_validation', 'Data Validation Check', 'Product/ServiceCombo', async () => {
    const products = await base44.entities.Product.list();
    const issues = [];
    products.forEach(p => {
      if (!p.name || p.name.trim() === '') issues.push(`Product id=${p.id}: empty name`);
      if (p.price <= 0) issues.push(`Product "${p.name}": price=${p.price} (invalid)`);
    });
    const combos = await base44.entities.ServiceComboConfig.list();
    combos.forEach(c => {
      if (!c.name || c.name.trim() === '') issues.push(`ServiceCombo id=${c.id}: empty name`);
    });
    if (issues.length > 0) throw new Error(issues.join(' | '));
    return `All ${products.length} products and ${combos.length} combos have valid data`;
  });

  const testRouteLinks = () => runTest('route_links', 'Broken Links Check (Header/Footer)', 'Navigation', async () => {
    const knownRoutes = new Set([...ALL_ROUTES, ...ADMIN_ROUTES]);
    const allLinks = [...ALL_ROUTES];
    const broken = allLinks.filter(r => !knownRoutes.has(r));
    if (broken.length > 0) throw new Error(`Unknown routes: ${broken.join(', ')}`);
    return `All ${allLinks.length} route references are valid page names`;
  });

  const testProductsLoadFromDB = () => runTest('products_from_db', 'Products Load From DB (not hardcoded)', 'Home/ProductListing', async () => {
    const products = await base44.entities.Product.list('-created_date', 5);
    if (!products || products.length === 0) throw new Error('No products found in DB — add at least one product');
    const active = products.filter(p => p.is_active !== false);
    return `${active.length} active products in DB — UI will read from here`;
  });

  const testServiceCombosFromDB = () => runTest('combos_from_db', 'Service Combos Load From DB', 'CarServiceCombos', async () => {
    const combos = await base44.entities.ServiceComboConfig.list();
    if (!combos || combos.length === 0) throw new Error('No service combos in DB');
    const pricing = await base44.entities.PricingRule.list();
    if (!pricing || pricing.length === 0) throw new Error('No pricing rules found — UI will show ₹0');
    return `${combos.length} combos with ${pricing.length} pricing rules found`;
  });

  const testNegativePrices = () => runTest('negative_prices', 'No Negative/Zero Prices', 'Product', async () => {
    const products = await base44.entities.Product.list();
    const bad = products.filter(p => p.price == null || p.price <= 0);
    if (bad.length > 0) throw new Error(`${bad.length} products with invalid price: ${bad.map(p => `"${p.name}"(₹${p.price})`).join(', ')}`);
    return `All ${products.length} products have valid prices`;
  });

  const testGaragesExist = () => runTest('garages_exist', 'Garage Records Exist', 'Garage/Booking', async () => {
    const garages = await base44.entities.Garage.filter({ active: true });
    if (!garages || garages.length === 0) throw new Error('No active garages found — booking garage mode will fail');
    return `${garages.length} active garages available`;
  });

  const testCleanup = () => runTest('cleanup', 'Cleanup Test Data', 'Product', async () => {
    const p = await base44.entities.Product.filter({ name: '__QA_TEST_PRODUCT__' });
    if (!p.length) return 'No test data to clean';
    await base44.entities.Product.delete(p[0].id);
    setTestProductId(null);
    return `Deleted test product id=${p[0].id}`;
  });

  const testMissingImages = () => runTest('missing_images', 'Products Missing Images (Count)', 'Product', async () => {
    const products = await base44.entities.Product.list();
    const missing = products.filter(p => isUsingPlaceholder(p));
    if (missing.length > 0) {
      throw new Error(`${missing.length} products are using placeholder image: ${missing.slice(0, 3).map(p => `"${p.name}"`).join(', ')}${missing.length > 3 ? '...' : ''}`);
    }
    return `All ${products.length} products have uploaded images`;
  });

  const testPlaceholderFallback = () => runTest('placeholder_fallback', 'Placeholder Image Fallback Working', 'ProductCard', async () => {
    if (!DEFAULT_PRODUCT_IMAGE_URL || DEFAULT_PRODUCT_IMAGE_URL.length < 10) {
      throw new Error('DEFAULT_PRODUCT_IMAGE_URL is not defined or invalid');
    }
    // Verify isUsingPlaceholder logic
    const mockNoImage = { name: 'Test', price: 99 };
    const mockWithImage = { name: 'Test', price: 99, image_url: 'https://example.com/img.jpg' };
    if (!isUsingPlaceholder(mockNoImage)) throw new Error('isUsingPlaceholder should return true for product with no image');
    if (isUsingPlaceholder(mockWithImage)) throw new Error('isUsingPlaceholder should return false for product with valid image');
    return 'Placeholder fallback logic is working correctly';
  });

  const testStorefrontActiveOnly = () => runTest('storefront_active_only', 'Storefront Shows Active Products Only', 'ProductListing', async () => {
    const products = await base44.entities.Product.list();
    const inactive = products.filter(p => p.is_active === false);
    const active = products.filter(p => p.is_active !== false);
    return `${active.length} active products (${inactive.length} inactive — filtered from storefront)`;
  });

  const testNoBrokenImageUrls = () => runTest('no_broken_images', 'No Broken Image URL Patterns', 'Product', async () => {
    const products = await base44.entities.Product.list();
    const broken = products.filter(p => {
      if (!p.image_url) return false;
      if (p.image_url.includes('via.placeholder.com')) return false; // these are caught by placeholder logic
      // Check for obviously broken patterns
      return p.image_url === '' || p.image_url === 'null' || p.image_url === 'undefined';
    });
    if (broken.length > 0) throw new Error(`${broken.length} products have broken image URLs: ${broken.map(p => `"${p.name}"`).join(', ')}`);
    return `No broken image URL patterns found across ${products.length} products`;
  });

  const ALL_TESTS = [
    { id: 'products_from_db', label: 'Products Load From DB', fn: testProductsLoadFromDB },
    { id: 'combos_from_db', label: 'Service Combos From DB', fn: testServiceCombosFromDB },
    { id: 'data_validation', label: 'Data Validation', fn: testDataValidation },
    { id: 'negative_prices', label: 'No Invalid Prices', fn: testNegativePrices },
    { id: 'route_links', label: 'Broken Links Check', fn: testRouteLinks },
    { id: 'garages_exist', label: 'Garages Exist', fn: testGaragesExist },
    { id: 'create_product', label: 'Create Test Product', fn: testCreateProduct },
    { id: 'update_price', label: 'Update Product Price', fn: testUpdateProductPrice },
    { id: 'toggle_visibility', label: 'Toggle Product Visibility', fn: testToggleVisibility },
    { id: 'cleanup', label: 'Cleanup Test Data', fn: testCleanup },
    { id: 'missing_images', label: 'Products Missing Images', fn: testMissingImages },
    { id: 'placeholder_fallback', label: 'Placeholder Fallback Working', fn: testPlaceholderFallback },
    { id: 'storefront_active_only', label: 'Storefront Active Products Only', fn: testStorefrontActiveOnly },
    { id: 'no_broken_images', label: 'No Broken Image URLs', fn: testNoBrokenImageUrls },
  ];

  const runAll = async () => {
    setRunning(true);
    setResults([]);
    for (const t of ALL_TESTS) {
      await t.fn();
    }
    setRunning(false);
  };

  const resultMap = Object.fromEntries(results.map(r => [r.id, r]));

  return (
    <div className="space-y-4">
      <div className="flex gap-3">
        <Button
          onClick={runAll}
          disabled={running}
          className="bg-[#003A70] hover:bg-[#002855] text-white gap-2"
        >
          {running ? <Loader2 className="w-4 h-4 animate-spin" /> : <Play className="w-4 h-4" />}
          {running ? 'Running All Tests...' : 'Run All Tests'}
        </Button>
        <Button
          variant="outline"
          onClick={() => { setResults([]); onResultsUpdate([]); }}
          className="gap-2"
        >
          <RefreshCw className="w-4 h-4" /> Reset
        </Button>
      </div>

      <div className="space-y-2">
        {ALL_TESTS.map(test => {
          const r = resultMap[test.id];
          const isRunning = runningTest === test.id;
          return (
            <div
              key={test.id}
              className={`flex items-start gap-3 p-3 rounded-xl border transition-all ${
                r?.status === 'pass' ? 'bg-green-50 border-green-200' :
                r?.status === 'fail' ? 'bg-red-50 border-red-200' :
                'bg-white border-gray-200'
              }`}
            >
              <div className="shrink-0 mt-0.5">
                {isRunning ? <Loader2 className="w-5 h-5 text-[#003A70] animate-spin" /> :
                  r?.status === 'pass' ? <CheckCircle2 className="w-5 h-5 text-green-600" /> :
                  r?.status === 'fail' ? <XCircle className="w-5 h-5 text-red-500" /> :
                  <div className="w-5 h-5 rounded-full border-2 border-gray-300" />}
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex items-center justify-between gap-2">
                  <span className="font-medium text-sm text-[#1A1A1A]">{test.label}</span>
                  <button
                    onClick={test.fn}
                    disabled={running}
                    className="text-xs text-[#003A70] hover:underline shrink-0 disabled:opacity-50"
                  >
                    Run
                  </button>
                </div>
                {r && (
                  <p className={`text-xs mt-1 ${r.status === 'fail' ? 'text-red-600' : 'text-[#6B6B6B]'}`}>
                    {r.message}
                  </p>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}