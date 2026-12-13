import HtmlWebpackPlugin from "html-webpack-plugin";
import path from "node:path";



export default {
    mode: "development",
    entry: "./src/index.js",
    output: {
        filename: "main.js", 
        clean: true,
        path: path.resolve(import.meta.dirname, "dist"),
    },
    plugins: [
        new HtmlWebpackPlugin({
            template: "./index.html",
            filename: "index.html"
        })
    ]
}

