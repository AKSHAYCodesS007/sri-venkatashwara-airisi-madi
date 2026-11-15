'use client';

import React, { useState, useEffect } from 'react';
import dynamic from 'next/dynamic';
import {
  Product,
  Category,
  OfferBanner,
  Order,
  StoreInfo,
} from '@/types';
import {
  STORE_INFO,
  CATEGORIES,
  PRODUCTS,
  DEFAULT_OFFER_BANNERS,
  SAMPLE_ORDERS,
} from '@/data/seed-data';
import {
  getStoreInfo,
  getCategories,
  getProducts,
  getOfferBanners,
  getOrders,
  saveProduct,
  deleteProduct,
  resetProducts,
  updateOrderStatus,
  deleteOrder,
  saveOfferBanner,
  deleteOfferBanner,
  resetOfferBanners,
} from '@/lib/data-service';
import BannerManagerModal from '@/components/home/BannerManagerModal';

const AdminDashboard = dynamic(() => import('@/components/admin/AdminDashboard'), {
  loading: () => (
    <div className="min-h-screen bg-[#0C2B1D] flex flex-col items-center justify-center p-6 text-white text-center">
      <div className="w-12 h-12 border-4 border-[#C59B27] border-t-transparent rounded-full animate-spin mb-4" />
      <span className="text-sm font-semibold tracking-wide text-[#E6E2D8]">
        Securing Admin Channel...
      </span>
    </div>
  ),
  ssr: false,
});

export default function AdminPage() {
  const [storeInfo, setStoreInfo] = useState<StoreInfo>(STORE_INFO);
  const [categories, setCategories] = useState<Category[]>(CATEGORIES);
  const [products, setProducts] = useState<Product[]>(PRODUCTS);
  const [offerBanners, setOfferBanners] = useState<OfferBanner[]>(DEFAULT_OFFER_BANNERS);
  const [orders, setOrders] = useState<Order[]>(SAMPLE_ORDERS);
  const [isBannerManagerOpen, setIsBannerManagerOpen] = useState(false);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 3000);
  };

  useEffect(() => {
    document.title = 'Admin Command Center | Sri Venkateswara Arisi Mandy';

    async function loadAdminData() {
      try {
        const [sInfo, cats, prods, banners, ords] = await Promise.all([
          getStoreInfo(),
          getCategories(),
          getProducts(),
          getOfferBanners(),
          getOrders(),
        ]);
        setStoreInfo(sInfo);
        setCategories(cats);
        setProducts(prods);
        setOfferBanners(banners);
        setOrders(ords);
      } catch (err) {
        console.error('Failed to load admin data:', err);
      }
    }

    loadAdminData();
  }, []);

  // Product Catalog Handlers
  const handleSaveProduct = async (productData: Product) => {
    const updated = await saveProduct(productData);
    setProducts(updated);
    const updatedCats = await getCategories(updated);
    setCategories(updatedCats);
    showToast(`Product "${productData.name}" saved successfully!`);
  };

  const handleDeleteProduct = async (id: string) => {
    const updated = await deleteProduct(id);
    setProducts(updated);
    const updatedCats = await getCategories(updated);
    setCategories(updatedCats);
    showToast('Product removed from catalog.');
  };

  const handleResetProducts = async () => {
    const updated = await resetProducts();
    setProducts(updated);
    const updatedCats = await getCategories(updated);
    setCategories(updatedCats);
    showToast('Product catalog restored to factory defaults.');
  };

  // Order Status Handlers
  const handleUpdateOrderStatus = async (
    orderId: string,
    newStatus: string,
    newStep: number,
    logMessage?: string,
    location?: string
  ) => {
    const updated = await updateOrderStatus(orderId, newStatus, newStep, logMessage, location);
    setOrders(updated);
    showToast(`Order #${orderId} status updated to "${newStatus}"!`);
  };

  const handleDeleteOrder = async (orderId: string) => {
    const updated = await deleteOrder(orderId);
    setOrders(updated);
    showToast(`Order #${orderId} deleted successfully.`);
  };

  // Banner Manager Handlers
  const handleSaveBanner = async (banner: OfferBanner) => {
    const updated = await saveOfferBanner(banner);
    setOfferBanners(updated);
    showToast('Spotlight Offer Banner saved successfully!');
  };

  const handleDeleteBanner = async (id: string) => {
    const updated = await deleteOfferBanner(id);
    setOfferBanners(updated);
    showToast('Banner removed from Spotlight.');
  };

  const handleResetBanners = async () => {
    const updated = await resetOfferBanners();
    setOfferBanners(updated);
    showToast('Banners restored to factory defaults.');
  };

  const handleBackToStore = () => {
    try {
      if (window.opener && !window.opener.closed) {
        window.close();
        return;
      }
    } catch {}
    window.location.href = '/';
  };

  return (
    <div className="min-h-screen bg-[#F4F1EA]">
      {/* Toast Notification */}
      {toastMessage && (
        <div className="fixed bottom-6 right-6 z-50 bg-[#133E2B] text-white border border-[#C59B27] px-4 py-3 rounded-2xl shadow-2xl flex items-center gap-3 animate-fade-in text-xs font-semibold">
          <span className="w-2 h-2 rounded-full bg-[#C59B27] animate-ping" />
          <span>{toastMessage}</span>
        </div>
      )}

      <AdminDashboard
        orders={orders}
        storeInfo={storeInfo}
        onUpdateOrderStatus={handleUpdateOrderStatus}
        onDeleteOrder={handleDeleteOrder}
        onBackToStore={handleBackToStore}
        onOpenBannerManager={() => setIsBannerManagerOpen(true)}
        offerBanners={offerBanners}
        onDeleteBanner={handleDeleteBanner}
        onResetBanners={handleResetBanners}
        products={products}
        categories={categories}
        onSaveProduct={handleSaveProduct}
        onDeleteProduct={handleDeleteProduct}
        onResetProducts={handleResetProducts}
      />

      <BannerManagerModal
        isOpen={isBannerManagerOpen}
        onClose={() => setIsBannerManagerOpen(false)}
        banners={offerBanners}
        products={products}
        onSaveBanner={handleSaveBanner}
        onDeleteBanner={handleDeleteBanner}
        onResetBanners={handleResetBanners}
      />
    </div>
  );
}
