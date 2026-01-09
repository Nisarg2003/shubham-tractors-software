import React, { useState } from "react";
import InputField from "../components/InputField";
import AuthButton from "../components/AuthButton";
import AuthCard from "../components/AuthCard";
import axios from "axios";
import { useNavigate } from "react-router-dom";
import { useDispatch } from "react-redux";
import { setUser } from "../features/userSlice";

const Login = () => {
  const navigate = useNavigate();
  const dispatch = useDispatch();

  const [formData, setFormData] = useState({ email: "", password: "" });

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleLogin = async (e) => {
    e.preventDefault();

    if (!formData.email || !formData.password) {
      alert("Email and Password are required!");
      return;
    }

    try {
      const { data } = await axios.post(
        "https://shubham-tractors.onrender.com/api/user/login",
        formData
      );

      dispatch(setUser(data.user));
      localStorage.setItem("user", data.user._id);

      alert("Login Successful!");
      navigate("/dashboard");
    } catch (error) {
      console.error(error);

      if (error.response) {
        alert(error.response.data.message || "Login Failed");
      } else {
        alert("Something went wrong!");
      }
    }
  };

  return (
    <AuthCard
      title="Welcome Back 👋"
      footer={
        <>
          Don’t have an account?{" "}
          <a
            href="/register"
            className="text-blue-600 hover:underline font-medium"
          >
            Register
          </a>
        </>
      }
    >
      <form onSubmit={handleLogin}>
        <InputField
          label="Email"
          type="email"
          name="email"
          placeholder="Enter your email"
          value={formData.email}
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
        <AuthButton text="Login" />
      </form>
    </AuthCard>
  );
};

export default Login;
