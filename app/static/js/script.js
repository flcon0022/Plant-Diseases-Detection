document.addEventListener("DOMContentLoaded", () => {
  const form = document.getElementById("upload-form");
  const imageInput = document.getElementById("imageInput");
  const previewImage = document.getElementById("previewImage");
  const resultDiv = document.getElementById("result");

  // Preview Image Before Upload
  imageInput.addEventListener("change", () => {
    const file = imageInput.files[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = e => {
        previewImage.src = e.target.result;
        previewImage.classList.remove("d-none");
      };
      reader.readAsDataURL(file);
    }
  });

  // Handle Form Submission
  form.addEventListener("submit", async (e) => {
    e.preventDefault(); // Stop normal form submit

    const file = imageInput.files[0];
    if (!file) {
      alert("Please upload an image first!");
      return;
    }

    // Prepare form data
    const formData = new FormData();
    formData.append("image", file);

    // Show loading state
    resultDiv.classList.remove("d-none", "alert-info", "alert-success", "alert-danger");
    resultDiv.classList.add("alert-info");
    resultDiv.innerText = "⏳ Analyzing image, please wait...";

    try {
      const response = await fetch("/predict", {
        method: "POST",
        body: formData,
      });

      if (!response.ok) {
        throw new Error("Prediction request failed.");
      }

      const data = await response.json();

      // Display prediction result
      resultDiv.classList.remove("alert-info", "alert-danger");
      resultDiv.classList.add("alert-success");
      resultDiv.innerHTML = `
        ✅ <strong>Disease:</strong> ${data.disease}<br>
        💡 <strong>Recommendation:</strong> ${data.recommendation}
      `;
    } catch (error) {
      console.error("Error:", error);
      resultDiv.classList.remove("alert-info", "alert-success");
      resultDiv.classList.add("alert-danger");
      resultDiv.innerText = "❌ Error: Could not get prediction.";
    }
  });
});
