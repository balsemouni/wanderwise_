#!/usr/bin/env python3
"""
WanderWise Dependency Installer
Run this script before starting the application
"""

import subprocess
import sys
import os

def install_dependencies():
    """Install all required dependencies"""
    print("Installing WanderWise dependencies...")
    
    # List of required packages
    dependencies = [
        "flask",
        "flask-cors",
        "pandas",
        "numpy",
        "scikit-learn",
        "selenium",
        "webdriver-manager"  # For automatic webdriver management
    ]
    
    try:
        # Install each dependency
        for package in dependencies:
            print(f"Installing {package}...")
            subprocess.check_call([sys.executable, "-m", "pip", "install", package])
        
        print("All dependencies installed successfully!")
        return True
        
    except subprocess.CalledProcessError as e:
        print(f"Error installing dependencies: {e}")
        return False
    except Exception as e:
        print(f"Unexpected error: {e}")
        return False

if __name__ == "__main__":
    success = install_dependencies()
    if success:
        print("\n✅ Dependencies installed successfully!")
        print("You can now run: python main.py")
    else:
        print("\n❌ Failed to install dependencies")
        sys.exit(1)