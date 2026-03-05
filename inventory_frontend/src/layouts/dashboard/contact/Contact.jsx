const Contact = () => {
  return (
    <div className="min-h-screen flex items-center justify-center p-6 bg-gray-50">

      <div className="bg-white shadow-xl rounded-2xl p-10 max-w-4xl w-full">

        {/* Title */}
        <h1 className="text-4xl font-bold text-center mb-10">
          Contact Us
        </h1>

        {/* Contact Info Grid */}
        <div className="grid md:grid-cols-3 gap-6 text-center">
            {/* Phone */}
<div className="p-6 border rounded-xl hover:shadow-lg transition">
  <h2 className="text-xl font-semibold mb-2">📞 Phone</h2>

  <a
    href="tel:09610993399"
    className="text-gray-600 hover:text-blue-600 hover:underline"
  >
    09610993399
  </a>
</div>

          {/* Email */}
          <div className="p-6 border rounded-xl hover:shadow-lg transition">
  <h2 className="text-xl font-semibold mb-2">📧 Email</h2>

  <a
    href="mailto:helpdesk@telecash.com.bd"
    className="text-gray-600 hover:text-blue-600"
  >
    helpdesk@telecash.com.bd
  </a>
</div>

          {/* Website */}
         <div className="p-6 border rounded-xl hover:shadow-lg transition">
  <h2 className="text-xl font-semibold mb-2">🌐 Website</h2>

  <a
    href="https://telecash.com.bd/"
    target="_blank"
    rel="noopener noreferrer"
    className="text-blue-600 hover:underline"
  >
    https://telecash.com.bd/
  </a>
</div>

{/* Facebook */}
<div className="p-6 border rounded-xl hover:shadow-lg transition">
  <h2 className="text-xl font-semibold mb-2">📘 Facebook</h2>

  <a
    href="https://www.facebook.com/TeleCashLimited"
    target="_blank"
    rel="noopener noreferrer"
    className="text-gray-600 hover:text-blue-600 hover:underline"
  >
    TeleCash Limited Facebook Page
  </a>
</div>

{/* LinkedIn */}
<div className="p-6 border rounded-xl hover:shadow-lg transition">
  <h2 className="text-xl font-semibold mb-2">💼 LinkedIn</h2>

  <a
    href="https://www.linkedin.com/company/telecashbd/"
    target="_blank"
    rel="noopener noreferrer"
    className="text-gray-600 hover:text-blue-600 hover:underline"
  >
    TeleCash BD LinkedIn
  </a>
</div>

{/* Location */}
<div className="p-6 border rounded-xl hover:shadow-lg transition">
  <h2 className="text-xl font-semibold mb-2">📍 Location</h2>

  <a
    href="https://www.google.com/maps/dir/?api=1&destination=10th+Floor,+Rupayan+Trade+Center,+114+Bangla+Motor"
    target="_blank"
    rel="noopener noreferrer"
    className="text-gray-600 hover:text-blue-600 hover:underline"
  >
    10th Floor, Rupayan Trade Center, 114 Bangla Motor
  </a>
</div>

        </div>

      </div>
    </div>
  );
};

export default Contact;