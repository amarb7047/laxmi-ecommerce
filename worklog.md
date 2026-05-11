---
Task ID: 1
Agent: Main Agent
Task: Fix hydration error <a> nested inside <a> in ProductCard + Fix Save Address not working

Work Log:
- Analyzed the ProductCard component and found nested Link components causing <a> inside <a> hydration error
- Replaced the inner <Link href="/account/wishlist"> with a Button using router.push() for programmatic navigation
- Added useRouter import and handleWishlist function with preventDefault/stopPropagation
- Analyzed the Address save issue: handleSubmit silently failed when API returned non-ok responses (no error toast shown)
- Added client-side form validation for required fields (fullName, phone, addressLine1, city, state, pincode)
- Added proper error handling for non-ok API responses (shows API error messages via toast)
- Fixed same issues in checkout page's handleAddAddress function
- Fixed fetchAddresses error handling in both addresses page and checkout page
- Fixed pre-existing build error: wrapped useSearchParams() in Suspense boundary on /products page
- Verified build succeeds with all changes

Stage Summary:
- Fixed hydration error by removing nested <Link> in ProductCard, replaced with programmatic navigation
- Fixed Save Address by adding client-side validation + server error feedback
- Fixed products page Suspense boundary issue for clean build
- All 4 files modified: product-card.tsx, addresses/page.tsx, checkout/page.tsx, products/page.tsx
