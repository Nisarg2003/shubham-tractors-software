import React, { useState } from "react";
import InputField from "../components/InputField";
import AuthButton from "../components/AuthButton";
import AuthCard from "../components/AuthCard";
import { useNavigate } from "react-router-dom";
import axios from "axios";

const Register = () => {
  const navigate = useNavigate();
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    password: "",
    userId: "",
  });

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleRegister = async (e) => {
    e.preventDefault();

    if (
      !formData.email ||
      !formData.password ||
      !formData.userId ||
      !formData.name
    ) {
      alert("All fields are required!");
      return;
    }

    try {
      await axios.post(
        "https://shubham-tractors.onrender.com/api/user/register",
        formData
      );

      alert("Registration Successful!");
      navigate("/login");
    } catch (error) {
      console.error(error);
      alert("Something went wrong!");
    }
  };

  return (
    <AuthCard
      title="Create Account 🚀"
      footer={
        <>
          Already have an account?{" "}
          <a
            href="/login"
            className="text-blue-600 hover:underline font-medium"
          >
            Login
          </a>
        </>
      }
    >
      <form onSubmit={handleRegister}>
        <InputField
          label="Name"
          type="text"
          name="name"
          placeholder="Enter your name"
          value={formData.name}
          onChange={handleChange}
        />
        <InputField
          label="Email"
          type="email"
          name="email"
          placeholder="Enter your email"
          value={formData.email}
          onChange={handleChange}
        />
        <InputField
          label="ContactNo"
          type="Number"
          name="contactNo"
          placeholder="Enter your contact number"
          value={formData.contactNo}
          onChange={handleChange}
        />
        <InputField
          label="User ID"
          type="text"
          name="userId"
          placeholder="Enter unique user ID"
          value={formData.userId}
          onChange={handleChange}
        />
        <InputField
          label="Password"
          type="password"
          name="password"
          placeholder="Enter your password"
          value={formData.password}
          onChange={handleChange}
        />
        <AuthButton text="Register" />
      </form>
    </AuthCard>
  );
};

export default Register;
