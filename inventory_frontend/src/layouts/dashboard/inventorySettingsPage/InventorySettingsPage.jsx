import React from "react";

const InventorySettingsPage = () => {
  const settingsData = [
    { title: "Company Name", value: "TeleCash Limited" },
    { title: "Email", value: "support@telecash.com.bd" },
    { title: "Low Stock Alert", value: "10 Items" },
    { title: "Currency", value: "BDT - Bangladeshi Taka" },
    { title: "Tax Rate", value: "5% VAT" },
    { title: "Backup Status", value: "Auto Backup Enabled" }
  ];

  return (
    <div className="min-h-screen p-8 bg-gray-50">
      <h1 className="text-3xl font-bold mb-8">Inventory Settings</h1>

      <div className="grid md:grid-cols-3 gap-6">
        {settingsData.map((item, index) => (
          <div
            key={index}
            className="p-6 rounded-2xl shadow-lg bg-white hover:shadow-xl transition"
          >
            <h2 className="text-lg font-semibold mb-2">{item.title}</h2>
            <p className="text-gray-600">{item.value}</p>
          </div>
        ))}
      </div>

      <div className="mt-10 p-6 rounded-2xl bg-white shadow-lg">
        <h2 className="text-xl font-semibold mb-4">Quick Actions</h2>
        <div className="flex gap-4 flex-wrap">
          <button className="btn btn-primary">Update Settings</button>
          <button className="btn btn-secondary">Backup Now</button>
          <button className="btn btn-outline">View Logs</button>
        </div>
      </div>
    </div>
  );
};

export default InventorySettingsPage;
