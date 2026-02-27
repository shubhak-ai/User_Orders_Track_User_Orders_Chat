output "ai_eks_role_arn" {
  value = aws_iam_role.ai_eks_role.arn
}

output "ai_lambda_role_arn" {
  value = aws_iam_role.ai_lambda_role.arn
}
